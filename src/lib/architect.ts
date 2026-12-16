import { z } from "zod";
import type {
  ArchitectInput,
  ArchitectureNode,
  BlueprintResult,
  ComplianceLevel,
  IntegrationOption,
  ScaleTier,
  SolutionTrack,
  SprintPhase,
} from "./types";

export const architectInputSchema = z.object({
  track: z.enum(["ai-agents", "saas-platform", "llm-integration", "cloud-devops"]),
  scale: z.enum(["mvp", "growth", "enterprise"]),
  compliance: z.enum(["standard", "soc2-gdpr", "hipaa-iso"]),
  integrations: z
    .array(
      z.enum([
        "crm-erp",
        "slack-teams",
        "vector-db",
        "stripe-billing",
        "webhooks-api",
        "sso-rbac",
      ])
    )
    .default([]),
  projectGoal: z.string().trim().min(10, "Describe your project goal in at least 10 characters.").max(1200),
  monthlyOpsHoursSaved: z.number().min(10).max(5000).optional(),
});

interface TrackConfig {
  label: string;
  baseWeeks: number;
  baseCostUsd: number;
  baseComplexity: number;
  defaultHoursSaved: number;
  stack: BlueprintResult["recommendedStack"];
  coreNode: ArchitectureNode;
  risks: string[];
}

const TRACK_CONFIGS: Record<SolutionTrack, TrackConfig> = {
  "ai-agents": {
    label: "Autonomous AI Agents & Workflow Automation",
    baseWeeks: 5,
    baseCostUsd: 12000,
    baseComplexity: 48,
    defaultHoursSaved: 180,
    stack: {
      frontend: ["Next.js 16 (App Router)", "TypeScript", "Tailwind CSS"],
      backend: ["Python FastAPI", "Node.js Worker Queue", "Redis Streams"],
      aiLayer: ["LangGraph / Agent Orchestrator", "Structured Tool Calling", "Guardrails & Eval Suite"],
      database: ["PostgreSQL", "pgvector / Qdrant"],
      infrastructure: ["Docker", "Cloud Run / ECS", "OpenTelemetry"],
    },
    coreNode: {
      id: "agent-core",
      layer: "AI / Core Engine",
      label: "Multi-Step Agent Runtime",
      tech: "LangGraph + Tool Sandbox",
      detail: "Stateful planning loop with human-in-the-loop approval gates and deterministic retries.",
    },
    risks: [
      "Tool-call hallucination or infinite loops -> Mitigated via strict JSON schema validation, step budgets, and fallback handlers.",
      "Prompt/model drift over time -> Mitigated via automated golden-dataset regression evals on every release.",
    ],
  },
  "saas-platform": {
    label: "Scalable Digital & SaaS Platform",
    baseWeeks: 6,
    baseCostUsd: 15000,
    baseComplexity: 44,
    defaultHoursSaved: 120,
    stack: {
      frontend: ["Next.js 16", "TypeScript", "Tailwind CSS", "TanStack Query"],
      backend: ["Node.js / NestJS or Next.js API", "Zod Validation", "Background Jobs"],
      aiLayer: ["Optional Copilot Endpoints", "Semantic Search"],
      database: ["PostgreSQL (Prisma)", "Redis Cache"],
      infrastructure: ["Vercel / AWS ECS", "GitHub Actions CI/CD", "Sentry"],
    },
    coreNode: {
      id: "saas-core",
      layer: "AI / Core Engine",
      label: "Multi-Tenant Domain Engine",
      tech: "Modular Services + Event Bus",
      detail: "Tenant-isolated business logic, usage metering, and asynchronous job processing.",
    },
    risks: [
      "Cross-tenant data leakage -> Mitigated via PostgreSQL Row-Level Security (RLS) and automated tenant isolation tests.",
      "N+1 query bottlenecks at scale -> Mitigated via indexed read replicas, Redis caching, and query profiling.",
    ],
  },
  "llm-integration": {
    label: "Custom LLM & RAG Knowledge System",
    baseWeeks: 4,
    baseCostUsd: 9500,
    baseComplexity: 42,
    defaultHoursSaved: 150,
    stack: {
      frontend: ["Next.js 16", "Streaming UI (SSE)", "Citation Viewer"],
      backend: ["Python FastAPI", "Document Ingestion Pipeline", "Async Workers"],
      aiLayer: ["Hybrid Vector + BM25 Search", "Cross-Encoder Reranker", "Grounded Citation Prompts"],
      database: ["PostgreSQL", "Qdrant / Pinecone"],
      infrastructure: ["Docker", "Cloud Storage (S3/GCS)", "Langfuse Tracing"],
    },
    coreNode: {
      id: "rag-core",
      layer: "AI / Core Engine",
      label: "Hybrid RAG & Grounding Pipeline",
      tech: "Semantic Chunking + Reranker",
      detail: "Ingests PDFs/docs/APIs, enforces ACL permissions on retrieval, and cites exact source passages.",
    },
    risks: [
      "Stale or unverified answers -> Mitigated via incremental document sync webhooks and strict citation-only prompting.",
      "Unauthorized document retrieval -> Mitigated via metadata ACL filtering before vector similarity scoring.",
    ],
  },
  "cloud-devops": {
    label: "Cloud Architecture & DevOps Modernization",
    baseWeeks: 4,
    baseCostUsd: 10500,
    baseComplexity: 46,
    defaultHoursSaved: 100,
    stack: {
      frontend: ["Internal Ops Portal (Next.js)", "Grafana Dashboards"],
      backend: ["Go / Node.js Microservices", "gRPC / REST Gateway"],
      aiLayer: ["AIOps Anomaly Alerts", "Automated Incident Summaries"],
      database: ["Managed PostgreSQL", "Timescale / ClickHouse Logs"],
      infrastructure: ["Terraform IaC", "Kubernetes / Cloud Run", "GitHub Actions + OIDC"],
    },
    coreNode: {
      id: "infra-core",
      layer: "AI / Core Engine",
      label: "IaC & Zero-Downtime Pipeline",
      tech: "Terraform + Blue/Green Deploy",
      detail: "Reproducible multi-environment provisioning with automated canary rollbacks and secret rotation.",
    },
    risks: [
      "Configuration drift across environments -> Mitigated via GitOps-enforced Terraform state locking.",
      "Runaway cloud spend -> Mitigated via autoscaling ceilings, budget alerts, and spot/preemptible worker pools.",
    ],
  },
};

const SCALE_MULTIPLIERS: Record<ScaleTier, { weeks: number; cost: number; complexity: number; label: string }> = {
  mvp: { weeks: 1.0, cost: 1.0, complexity: 1.0, label: "MVP / Pilot" },
  growth: { weeks: 1.45, cost: 1.65, complexity: 1.25, label: "Growth / Production" },
  enterprise: { weeks: 2.0, cost: 2.6, complexity: 1.5, label: "Enterprise Scale" },
};

const COMPLIANCE_ADDONS: Record<ComplianceLevel, { weeks: number; cost: number; complexity: number; label: string }> = {
  standard: { weeks: 0, cost: 0, complexity: 0, label: "Standard Security (TLS + OWASP)" },
  "soc2-gdpr": { weeks: 1.5, cost: 4500, complexity: 10, label: "SOC 2 & GDPR Readiness" },
  "hipaa-iso": { weeks: 3, cost: 9000, complexity: 18, label: "HIPAA / ISO 27001 Controls" },
};

const INTEGRATION_LABELS: Record<IntegrationOption, string> = {
  "crm-erp": "CRM / ERP Sync (HubSpot, Salesforce, SAP)",
  "slack-teams": "Slack / Microsoft Teams Bot & Alerts",
  "vector-db": "Vector Knowledge Base & Embeddings",
  "stripe-billing": "Stripe Subscriptions & Usage Metering",
  "webhooks-api": "Event Webhooks & Public REST/GraphQL API",
  "sso-rbac": "Enterprise SSO (SAML/OIDC) & Fine-Grained RBAC",
};

/**
 * Generates a deterministic, structured technical architecture blueprint and
 * effort/ROI estimate from a prospective client's project requirements.
 */
export function generateArchitectureBlueprint(input: ArchitectInput): BlueprintResult {
  const track = TRACK_CONFIGS[input.track];
  const scale = SCALE_MULTIPLIERS[input.scale];
  const compliance = COMPLIANCE_ADDONS[input.compliance];
  const integrationCount = input.integrations.length;

  const rawWeeks =
    track.baseWeeks * scale.weeks +
    compliance.weeks +
    integrationCount * 0.5;
  const minWeeks = Math.max(3, Math.round(rawWeeks));
  const maxWeeks = Math.max(minWeeks + 2, Math.round(rawWeeks * 1.25));

  const rawCost =
    track.baseCostUsd * scale.cost +
    compliance.cost +
    integrationCount * 1400;
  const minBudget = Math.round(rawCost / 500) * 500;
  const maxBudget = Math.round((rawCost * 1.3) / 500) * 500;

  const complexityScore = Math.min(
    98,
    Math.round(track.baseComplexity * scale.complexity + compliance.complexity + integrationCount * 4)
  );

  const hoursSaved = input.monthlyOpsHoursSaved ?? track.defaultHoursSaved;
  const estimatedMonthlySavingsUsd = Math.round(hoursSaved * 45);

  const nodes: ArchitectureNode[] = [
    {
      id: "edge-client",
      layer: "Client",
      label: "Web & Operator Interface",
      tech: track.stack.frontend.slice(0, 2).join(" + "),
      detail: `Responsive ${scale.label} UI with real-time status streaming and role-aware views.`,
    },
    {
      id: "api-gateway",
      layer: "API & Orchestration",
      label: "API Gateway & Auth Layer",
      tech:
        input.integrations.includes("sso-rbac")
          ? "REST/SSE + SAML/OIDC RBAC"
          : "Typed REST/SSE + Zod Schemas",
      detail: `${compliance.label} enforced at edge with rate limiting and audit logging.`,
    },
    track.coreNode,
    {
      id: "data-infra",
      layer: "Data & Infra",
      label: "Persistence, Cache & Observability",
      tech: `${track.stack.database.join(" + ")} on ${track.stack.infrastructure[0]}`,
      detail:
        integrationCount > 0
          ? `Connected integrations: ${input.integrations.map((i) => INTEGRATION_LABELS[i].split(" (")[0]).join(", ")}.`
          : "Zero-downtime CI/CD with OpenTelemetry metrics and automated backups.",
    },
  ];

  const discoveryWeeks = Math.max(1, Math.round(minWeeks * 0.2));
  const coreWeeks = Math.max(2, Math.round(minWeeks * 0.5));
  const hardenWeeks = Math.max(1, minWeeks - discoveryWeeks - coreWeeks);

  const phases: SprintPhase[] = [
    {
      phase: "Phase 1: Architecture & Foundations",
      durationWeeks: discoveryWeeks,
      deliverable: "System RFC, database schema, CI/CD pipeline, and core auth/security scaffolding.",
    },
    {
      phase: "Phase 2: Core Engine & Integrations",
      durationWeeks: coreWeeks,
      deliverable: `${track.label} workflows, ${integrationCount > 0 ? `${integrationCount} external integration(s)` : "primary APIs"}, and interactive UI.`,
    },
    {
      phase: "Phase 3: Hardening, Evals & Launch",
      durationWeeks: hardenWeeks,
      deliverable: "Load testing, automated evals/QA, observability dashboards, and production cutover.",
    },
  ];

  const summary = `Tailored ${scale.label} blueprint for "${input.projectGoal.slice(0, 120)}${
    input.projectGoal.length > 120 ? "..." : ""
  }" using Cynbit's ${track.label} stack with ${compliance.label}.`;

  return {
    trackLabel: track.label,
    summary,
    recommendedStack: track.stack,
    nodes,
    phases,
    estimatedWeeks: { min: minWeeks, max: maxWeeks },
    estimatedBudgetUsd: { min: minBudget, max: maxBudget },
    estimatedMonthlySavingsUsd,
    complexityScore,
    riskAndMitigations: track.risks,
  };
}

