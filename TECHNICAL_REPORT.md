# Technical Report: Cynbit AI Project Architect & Technical Inquiry Hub

**Applicant:** Suman Kumar Dey  
**Role:** Full Stack Developer Intern  
**Target Website Analyzed:** `https://www.cynbit.in/`  

---

## 1. Executive Summary & Problem Statement

### Website Analysis (User & Developer Perspective)
Cynbit Technologies positions itself around **AI automation, autonomous AI agents, custom LLM integrations, scalable digital platforms, and Cloud/DevOps** (`cynbit.in`), alongside its **BitElevate** talent ecosystem.

From a **user & conversion perspective**, prospective clients visiting engineering agencies typically face two friction points:
1. **Scope Ambiguity:** Non-technical stakeholders and founders often have a business problem (e.g., *"automate tier-1 customer support"*) but do not know the required tech stack, compliance overhead, realistic timeline, or budget range.
2. **Low-Context Lead Capture:** Traditional "Contact Us" forms collect only name, email, and a short message. This forces Cynbit's architects to spend discovery calls gathering basic requirements before they can even propose a technical direction.

From a **developer & product perspective**, an engineering-first company benefits from demonstrating its architectural rigor *before* the first call—turning the website itself into an interactive technical scoping tool that feeds a structured **Technical Inquiry Hub**.

---

## 2. Proposed Solution

We built the **Cynbit AI Project Architect & Technical Inquiry Hub**, a full-stack web application consisting of:
1. **Interactive Project Architect (`/`):** A live configurator where visitors choose a solution track, target scale, security/compliance tier, integrations, and operational hours saved to generate:
   - A 4-layer **System Architecture Blueprint** (`Client`, `API & Orchestration`, `AI / Core Engine`, `Data & Infra`)
   - Recommended **Tech Stack** grouped by layer
   - **3-Phase Sprint Delivery Roadmap** with week estimates
   - **Budget Range, ROI / Monthly Ops Savings, and Complexity Score**
   - **Risk & Mitigation Callouts** tailored to the selected architecture
   - **1-Click Markdown Brief Export** and **Lead Submission** returning a trackable Inquiry ID (`CYN-XXXX`)
2. **Technical Inquiry Hub (`/hub`):** An internal triage dashboard where Cynbit's engineering/sales team can search inquiries by tracking ID or keyword, filter by status (`new`, `reviewing`, `scoped`, `archived`), inspect auto-generated architecture specs, and save internal scoping notes.

---

## 3. Technical Stack Choices & Rationale

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Frontend & SSR** | Next.js (App Router) + React + TypeScript | Unified full-stack framework with strict type safety, fast navigation, and zero-config deployment to Vercel. |
| **Styling** | Tailwind CSS v4 + Lucide React | Rapid, responsive dark-mode UI aligned with modern AI/engineering developer aesthetics. |
| **API & Validation** | Next.js Route Handlers + Zod | Runtime schema validation (`architectInputSchema`, `createInquirySchema`, `patchSchema`) ensures malformed payloads return structured `400` errors. |
| **Architecture Engine** | Deterministic Domain Engine (`src/lib/architect.ts`) | Guarantees instant, reliable, reproducible estimates without requiring external LLM API keys in the live demo (and can be augmented with an LLM narrative layer in production). |
| **Persistence** | Repository Store (`src/lib/store.ts`) | Abstracts storage behind async CRUD functions (`listInquiries`, `getInquiryByIdOrCode`, `createInquiry`, `updateInquiry`) using JSON persistence with automatic `/tmp` fallback on serverless hosts (Vercel). Easily swappable for PostgreSQL/Prisma. |

---

## 4. Implementation & API Architecture

### Backend Endpoints
- `GET /api/health` — Service health check.
- `POST /api/estimate` — Validates `ArchitectInput` with Zod and returns a computed `BlueprintResult`.
- `GET /api/inquiries?status=&q=` — Lists stored inquiries sorted newest-first, supporting status and keyword/tracking-code filtering.
- `POST /api/inquiries` — Validates contact details + architecture input, computes the blueprint server-side, assigns a `CYN-XXXX` tracking code, and persists the record (`201 Created`).
- `GET /api/inquiries/[id]` — Retrieves a single inquiry by UUID or tracking code.
- `PATCH /api/inquiries/[id]` — Updates inquiry triage `status` or `internalNotes`.

### Key Engineering Decisions
- **Optimistic Local Preview + Server Sync:** The Project Architect renders instant local previews as the user adjusts sliders/chips while debouncing `POST /api/estimate` calls (`220ms`) with `AbortController` to avoid race conditions.
- **Serverless-Safe Persistence:** Read-only deployment environments (such as Vercel serverless functions) cannot write to the project root at runtime; `getStorePath()` automatically uses `/tmp/cynbit-inquiries.json` when `VERCEL` is set, with an in-memory cache fallback and seeded sample inquiries so the Inquiry Hub is immediately demonstrable.

---

## 5. Verification & Results

- **Type Checking:** `npm run typecheck` (`tsc --noEmit`) — verifies strict TypeScript compliance across frontend, shared domain types, and API route handlers.
- **Linting:** `npm run lint` — verifies Next.js Core Web Vitals and TypeScript ESLint rules.
- **Production Build:** `npm run build` — verifies static/dynamic route compilation and bundling.
- **Functional Smoke Test:** Verified `POST /api/estimate`, `POST /api/inquiries`, `GET /api/inquiries`, and `PATCH /api/inquiries/[id]` end-to-end.

### Impact Summary
- **For Prospective Clients:** Reduces time-to-clarity from days of back-and-forth emails to **<60 seconds** of interactive scoping.
- **For Cynbit Engineering:** Converts unstructured contact messages into **pre-scoped architectural briefs** with budget, compliance, and integration metadata ready for Sprint 1 planning.

