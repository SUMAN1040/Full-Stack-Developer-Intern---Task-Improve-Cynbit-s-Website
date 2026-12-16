# Cynbit AI Project Architect & Technical Inquiry Hub

A full-stack prototype built for the **Cynbit Technologies Full Stack Developer Intern** technical assessment.

## What It Solves
Replaces generic static "Contact Us" forms on agency/engineering websites (`cynbit.in`) with an **Interactive AI Project Architect & Technical Inquiry Hub** where prospective clients configure their solution track, scale, compliance tier, and integrations to receive an instant system architecture blueprint, sprint roadmap, budget range, and ROI estimate—and submit a trackable brief directly to Cynbit's engineering triage hub.

## Features
- **Interactive Project Architect (`/`):**
  - 4 Cynbit-aligned solution tracks (*Autonomous AI Agents*, *Scalable SaaS Platform*, *Custom LLM & RAG*, *Cloud & DevOps*).
  - Scale tiers (*MVP*, *Growth*, *Enterprise*), security/compliance controls (*Standard*, *SOC 2 & GDPR*, *HIPAA / ISO 27001*), and 6 integration modules.
  - Real-time architecture blueprint generation via `POST /api/estimate` with instant optimistic UI updates.
  - 1-click Markdown brief export and lead submission with generated tracking ID (`CYN-XXXX`).
- **Technical Inquiry Hub (`/hub`):**
  - Searchable, filterable lead triage dashboard (`GET /api/inquiries`).
  - Master-detail view displaying client goals, auto-generated architecture layers, budget/timeline estimates, status transitions, and internal engineering notes (`PATCH /api/inquiries/[id]`).

## Tech Stack
- **Framework:** Next.js (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Validation & API:** Next.js Route Handlers + Zod schemas
- **Persistence:** Repository pattern (`src/lib/store.ts`) with JSON file-backed storage (auto-seeded with realistic sample inquiries; Vercel `/tmp`-compatible)

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Project Architect and [http://localhost:3000/hub](http://localhost:3000/hub) for the Technical Inquiry Hub.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

## Documentation
See [TECHNICAL_REPORT.md](./TECHNICAL_REPORT.md) for the full problem statement, architecture decisions, API specification, and results.

