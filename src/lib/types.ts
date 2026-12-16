export type SolutionTrack =
  | "ai-agents"
  | "saas-platform"
  | "llm-integration"
  | "cloud-devops";

export type ScaleTier = "mvp" | "growth" | "enterprise";

export type ComplianceLevel = "standard" | "soc2-gdpr" | "hipaa-iso";

export type IntegrationOption =
  | "crm-erp"
  | "slack-teams"
  | "vector-db"
  | "stripe-billing"
  | "webhooks-api"
  | "sso-rbac";

export interface ArchitectInput {
  track: SolutionTrack;
  scale: ScaleTier;
  compliance: ComplianceLevel;
  integrations: IntegrationOption[];
  projectGoal: string;
  monthlyOpsHoursSaved?: number;
}

export interface ArchitectureNode {
  id: string;
  layer: "Client" | "API & Orchestration" | "AI / Core Engine" | "Data & Infra";
  label: string;
  tech: string;
  detail: string;
}

export interface SprintPhase {
  phase: string;
  durationWeeks: number;
  deliverable: string;
}

export interface BlueprintResult {
  trackLabel: string;
  summary: string;
  recommendedStack: {
    frontend: string[];
    backend: string[];
    aiLayer: string[];
    database: string[];
    infrastructure: string[];
  };
  nodes: ArchitectureNode[];
  phases: SprintPhase[];
  estimatedWeeks: { min: number; max: number };
  estimatedBudgetUsd: { min: number; max: number };
  estimatedMonthlySavingsUsd: number;
  complexityScore: number;
  riskAndMitigations: string[];
}

export type InquiryStatus = "new" | "reviewing" | "scoped" | "archived";

export interface TechnicalInquiry {
  id: string;
  trackingCode: string;
  createdAt: string;
  updatedAt: string;
  status: InquiryStatus;
  contact: {
    name: string;
    email: string;
    company: string;
    role?: string;
  };
  input: ArchitectInput;
  blueprint: BlueprintResult;
  internalNotes?: string;
}

