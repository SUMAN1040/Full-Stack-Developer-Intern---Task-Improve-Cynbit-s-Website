"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Cloud,
  Code2,
  Database,
  Check,
  Copy,
  Send,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { generateArchitectureBlueprint } from "@/lib/architect";
import type {
  ArchitectInput,
  BlueprintResult,
  ComplianceLevel,
  IntegrationOption,
  ScaleTier,
  SolutionTrack,
  TechnicalInquiry,
} from "@/lib/types";

const TRACK_OPTIONS: Array<{
  id: SolutionTrack;
  title: string;
  subtitle: string;
  icon: typeof Bot;
}> = [
  {
    id: "ai-agents",
    title: "Autonomous AI Agents",
    subtitle: "Multi-step workflows, tool calling & human-in-the-loop",
    icon: Bot,
  },
  {
    id: "saas-platform",
    title: "Scalable SaaS Platform",
    subtitle: "Multi-tenant web apps, billing & event pipelines",
    icon: Code2,
  },
  {
    id: "llm-integration",
    title: "Custom LLM & RAG",
    subtitle: "Private knowledge search, citations & ACL guardrails",
    icon: Database,
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    subtitle: "Terraform IaC, Kubernetes, CI/CD & observability",
    icon: Cloud,
  },
];

const SCALE_OPTIONS: Array<{ id: ScaleTier; label: string; desc: string }> = [
  { id: "mvp", label: "MVP / Pilot", desc: "1–5k users" },
  { id: "growth", label: "Growth", desc: "5–50k users" },
  { id: "enterprise", label: "Enterprise", desc: "Multi-region HA" },
];

const COMPLIANCE_OPTIONS: Array<{ id: ComplianceLevel; label: string }> = [
  { id: "standard", label: "Standard (TLS + OWASP)" },
  { id: "soc2-gdpr", label: "SOC 2 & GDPR" },
  { id: "hipaa-iso", label: "HIPAA / ISO 27001" },
];

const INTEGRATION_OPTIONS: Array<{ id: IntegrationOption; label: string }> = [
  { id: "crm-erp", label: "CRM / ERP Sync" },
  { id: "slack-teams", label: "Slack / Teams Bot" },
  { id: "vector-db", label: "Vector Knowledge DB" },
  { id: "stripe-billing", label: "Stripe Billing" },
  { id: "webhooks-api", label: "Webhooks & Public API" },
  { id: "sso-rbac", label: "Enterprise SSO & RBAC" },
];

const PRESET_GOALS: Array<{ label: string; track: SolutionTrack; goal: string }> = [
  {
    label: "Support Triage Agent",
    track: "ai-agents",
    goal: "Build an autonomous customer support & ticket triage agent that resolves tier-1 requests and escalates complex bugs to Slack with full context.",
  },
  {
    label: "Private Docs Copilot",
    track: "llm-integration",
    goal: "Create an internal engineering & compliance RAG assistant over PDFs and Confluence docs with strict RBAC and page-level citations.",
  },
  {
    label: "B2B Analytics SaaS",
    track: "saas-platform",
    goal: "Launch a multi-tenant B2B operations dashboard with Stripe metered billing, webhook ingestion, and role-based team workspaces.",
  },
];

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildMarkdownBrief(input: ArchitectInput, blueprint: BlueprintResult): string {
  const lines = [
    `# Cynbit Technical Architecture Brief`,
    ``,
    `**Track:** ${blueprint.trackLabel}`,
    `**Scale:** ${input.scale.toUpperCase()} | **Compliance:** ${input.compliance.toUpperCase()}`,
    `**Estimated Timeline:** ${blueprint.estimatedWeeks.min}-${blueprint.estimatedWeeks.max} weeks`,
    `**Estimated Budget:** ${formatUsd(blueprint.estimatedBudgetUsd.min)} - ${formatUsd(blueprint.estimatedBudgetUsd.max)}`,
    `**Estimated Monthly Ops Savings:** ${formatUsd(blueprint.estimatedMonthlySavingsUsd)}/mo`,
    ``,
    `## Project Goal`,
    input.projectGoal,
    ``,
    `## System Architecture Layers`,
    ...blueprint.nodes.map(
      (n) => `- **${n.layer} (${n.label}):** ${n.tech} — ${n.detail}`
    ),
    ``,
    `## Sprint Delivery Roadmap`,
    ...blueprint.phases.map(
      (p) => `- **${p.phase}** (${p.durationWeeks}w): ${p.deliverable}`
    ),
    ``,
    `## Risks & Mitigations`,
    ...blueprint.riskAndMitigations.map((r) => `- ${r}`),
  ];
  return lines.join("\n");
}

export function ProjectArchitect() {
  const [input, setInput] = useState<ArchitectInput>({
    track: "ai-agents",
    scale: "growth",
    compliance: "soc2-gdpr",
    integrations: ["crm-erp", "slack-teams", "vector-db"],
    projectGoal: PRESET_GOALS[0].goal,
    monthlyOpsHoursSaved: 200,
  });

  const [serverSync, setServerSync] = useState<{
    key: string;
    blueprint: BlueprintResult;
  } | null>(null);
  const inputKey = useMemo(() => JSON.stringify(input), [input]);
  const blueprint = useMemo(() => {
    if (serverSync && serverSync.key === inputKey) {
      return serverSync.blueprint;
    }
    return generateArchitectureBlueprint(input);
  }, [serverSync, inputKey, input]);

  const [copied, setCopied] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [contact, setContact] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<TechnicalInquiry | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (input.projectGoal.trim().length < 10) return;
      try {
        const res = await fetch("/api/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { blueprint: BlueprintResult };
          setServerSync({ key: inputKey, blueprint: data.blueprint });
        }
      } catch {
        // Local memoized preview remains active on abort/transient failure
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [input, inputKey]);

  const toggleIntegration = (option: IntegrationOption) => {
    setInput((prev) => {
      const exists = prev.integrations.includes(option);
      return {
        ...prev,
        integrations: exists
          ? prev.integrations.filter((i) => i !== option)
          : [...prev.integrations, option],
      };
    });
  };

  const handleCopyBrief = async () => {
    const md = buildMarkdownBrief(input, blueprint);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, input }),
      });
      const data = await res.json();
      if (!res.ok) {
        const fieldErrors = data.details
          ? Object.values(data.details as Record<string, string[] | undefined>)
              .flat()
              .filter(Boolean)
          : [];
        setSubmitError(
          fieldErrors[0] || data.error || "Please check your contact and project details."
        );
      } else {
        setSubmittedInquiry(data.inquiry as TechnicalInquiry);
        setShowSubmitForm(false);
      }
    } catch {
      setSubmitError("Network error while submitting inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const stackGroups = useMemo(
    () => [
      { label: "Frontend", items: blueprint.recommendedStack.frontend },
      { label: "Backend", items: blueprint.recommendedStack.backend },
      { label: "AI & Core", items: blueprint.recommendedStack.aiLayer },
      { label: "Data", items: blueprint.recommendedStack.database },
      { label: "Infra", items: blueprint.recommendedStack.infrastructure },
    ],
    [blueprint]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <section className="mb-8 border-b border-[#e5e5e0] pb-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8a8882]">
              Cynbit Technologies &middot; Interactive Project Scoping
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#141413] sm:text-4xl">
              Turn a rough product idea into a scoped technical brief.
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#575652] sm:text-[15px]">
              Built to replace static contact forms on{" "}
              <a
                href="https://www.cynbit.in/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[#141413] underline decoration-[#d4d3cc] underline-offset-4 hover:decoration-[#1d4ed8]"
              >
                cynbit.in
              </a>
              . Select your architecture track, compliance requirements, and integrations to
              preview a delivery roadmap and send a structured brief to Cynbit&apos;s engineering team.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 lg:items-end">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#8a8882]">
              Load an example brief
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_GOALS.map((preset) => {
                const isSelected = input.projectGoal === preset.goal;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setInput((prev) => ({
                        ...prev,
                        track: preset.track,
                        projectGoal: preset.goal,
                      }))
                    }
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#141413] bg-[#141413] text-white"
                        : "border-[#e5e5e0] bg-white text-[#575652] hover:border-[#d4d3cc] hover:text-[#141413]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Specification Form */}
        <div className="lg:col-span-5">
          <div className="rounded-lg border border-[#e5e5e0] bg-white divide-y divide-[#e5e5e0]">
            {/* 1. Solution Track */}
            <div className="p-5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                01 &middot; Solution Track
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TRACK_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = input.track === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, track: opt.id }))}
                      className={`flex flex-col items-start rounded-md border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? "border-[#1d4ed8] bg-[#eff6ff]"
                          : "border-[#e5e5e0] bg-[#fbfbf9] hover:border-[#d4d3cc] hover:bg-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${active ? "text-[#1d4ed8]" : "text-[#575652]"}`}
                      />
                      <span className="mt-2 text-[13px] font-semibold text-[#141413]">
                        {opt.title}
                      </span>
                      <span className="mt-0.5 text-xs leading-snug text-[#575652]">
                        {opt.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Target Scale */}
            <div className="p-5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                02 &middot; Target Scale
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {SCALE_OPTIONS.map((opt) => {
                  const active = input.scale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, scale: opt.id }))}
                      className={`rounded-md border p-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? "border-[#1d4ed8] bg-[#eff6ff]"
                          : "border-[#e5e5e0] bg-[#fbfbf9] hover:border-[#d4d3cc] hover:bg-white"
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#141413]">{opt.label}</div>
                      <div className="mt-0.5 text-[11px] text-[#575652]">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Security & Compliance */}
            <div className="p-5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                03 &middot; Security &amp; Compliance
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {COMPLIANCE_OPTIONS.map((opt) => {
                  const active = input.compliance === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, compliance: opt.id }))}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#15803d] bg-emerald-50 text-[#15803d]"
                          : "border-[#e5e5e0] bg-[#fbfbf9] text-[#575652] hover:border-[#d4d3cc] hover:text-[#141413]"
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Integrations */}
            <div className="p-5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                04 &middot; Required Integrations
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {INTEGRATION_OPTIONS.map((opt) => {
                  const active = input.integrations.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleIntegration(opt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]"
                          : "border-[#e5e5e0] bg-[#fbfbf9] text-[#575652] hover:border-[#d4d3cc] hover:text-[#141413]"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Ops Hours Saved */}
            <div className="p-5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ops-hours"
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]"
                >
                  05 &middot; Manual Ops Hours Saved / Mo
                </label>
                <span className="font-mono text-xs font-semibold text-[#1d4ed8]">
                  {input.monthlyOpsHoursSaved ?? 200} hrs/mo
                </span>
              </div>
              <input
                id="ops-hours"
                type="range"
                min={20}
                max={1000}
                step={20}
                value={input.monthlyOpsHoursSaved ?? 200}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    monthlyOpsHoursSaved: Number(e.target.value),
                  }))
                }
                className="mt-3 w-full cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#8a8882]">
                <span>20 hrs</span>
                <span>500 hrs</span>
                <span>1,000 hrs</span>
              </div>
            </div>

            {/* 6. Project Objective */}
            <div className="p-5">
              <label
                htmlFor="project-goal"
                className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]"
              >
                06 &middot; Project Objective
              </label>
              <textarea
                id="project-goal"
                rows={3}
                value={input.projectGoal}
                onChange={(e) =>
                  setInput((p) => ({ ...p, projectGoal: e.target.value }))
                }
                placeholder="Describe the workflow you want to automate or product you want to build..."
                className="mt-2.5 w-full rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-3 text-sm text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
              {input.projectGoal.trim().length < 10 && (
                <p className="mt-1.5 text-xs text-[#b45309]">
                  Enter at least 10 characters to describe your project objective.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Engineering Specification Sheet */}
        <div className="lg:col-span-7">
          <div className="rounded-lg border border-[#e5e5e0] bg-white">
            {/* Spec Document Header */}
            <div className="flex flex-col gap-4 border-b border-[#e5e5e0] p-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#15803d]" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#575652]">
                    Live Architecture Specification
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-[#141413]">
                  {blueprint.trackLabel}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#575652]">
                  {blueprint.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#d4d3cc] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#f4f4f0] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803d]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#575652]" />
                      Copy Markdown
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedInquiry(null);
                    setShowSubmitForm((s) => !s);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4ed8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1e40af] transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit Brief
                </button>
              </div>
            </div>

            {/* Submission Confirmation Banner */}
            {submittedInquiry && (
              <div className="border-b border-emerald-200 bg-emerald-50/70 px-6 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[#15803d]">
                      Brief Logged &mdash; Tracking ID: {submittedInquiry.trackingCode}
                    </div>
                    <p className="mt-0.5 text-xs text-[#141413]">
                      Saved to Cynbit&apos;s Technical Inquiry Hub for engineering review.
                    </p>
                  </div>
                  <Link
                    href={`/hub?q=${submittedInquiry.trackingCode}`}
                    className="inline-flex items-center gap-1.5 self-start rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#15803d] hover:bg-emerald-50 transition-colors sm:self-center"
                  >
                    Inspect in Inquiry Hub
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Inline Lead Submission Form */}
            {showSubmitForm && (
              <form
                onSubmit={handleSubmitInquiry}
                className="border-b border-[#e5e5e0] bg-[#fbfbf9] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Send Architecture Brief to Cynbit Engineering
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowSubmitForm(false)}
                    className="text-xs font-medium text-[#575652] hover:text-[#141413] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    placeholder="Full Name *"
                    value={contact.name}
                    onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                    className="rounded-md border border-[#d4d3cc] bg-white px-3 py-2 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Work Email *"
                    value={contact.email}
                    onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                    className="rounded-md border border-[#d4d3cc] bg-white px-3 py-2 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Company / Organization *"
                    value={contact.company}
                    onChange={(e) => setContact((c) => ({ ...c, company: e.target.value }))}
                    className="rounded-md border border-[#d4d3cc] bg-white px-3 py-2 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Role (e.g., CTO, Founder)"
                    value={contact.role}
                    onChange={(e) => setContact((c) => ({ ...c, role: e.target.value }))}
                    className="rounded-md border border-[#d4d3cc] bg-white px-3 py-2 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                {submitError && (
                  <p className="text-xs font-medium text-red-600">{submitError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting ? "Saving..." : "Confirm & Generate Tracking ID"}
                  </button>
                </div>
              </form>
            )}

            {/* 4-Column Metric Strip */}
            <div className="grid grid-cols-2 border-b border-[#e5e5e0] sm:grid-cols-4">
              <div className="border-b border-r border-[#e5e5e0] p-4 sm:border-b-0">
                <div className="text-[11px] font-medium text-[#575652]">Est. Timeline</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#141413]">
                  {blueprint.estimatedWeeks.min}&ndash;{blueprint.estimatedWeeks.max} wks
                </div>
              </div>

              <div className="border-b border-[#e5e5e0] p-4 sm:border-b-0 sm:border-r">
                <div className="text-[11px] font-medium text-[#575652]">Est. Investment</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#141413]">
                  {formatUsd(blueprint.estimatedBudgetUsd.min)}
                </div>
                <div className="font-mono text-[11px] text-[#8a8882]">
                  up to {formatUsd(blueprint.estimatedBudgetUsd.max)}
                </div>
              </div>

              <div className="border-r border-[#e5e5e0] p-4">
                <div className="text-[11px] font-medium text-[#575652]">Est. Ops Savings</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#15803d]">
                  {formatUsd(blueprint.estimatedMonthlySavingsUsd)}/mo
                </div>
              </div>

              <div className="p-4">
                <div className="text-[11px] font-medium text-[#575652]">Complexity</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#141413]">
                  {blueprint.complexityScore}
                  <span className="text-xs font-normal text-[#8a8882]">/100</span>
                </div>
              </div>
            </div>

            {/* 4-Layer System Architecture */}
            <div className="border-b border-[#e5e5e0] p-6">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                System Architecture Layers
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {blueprint.nodes.map((node, index) => (
                  <div
                    key={node.id}
                    className="rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-3.5"
                  >
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1d4ed8]">
                      0{index + 1} &middot; {node.layer}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#141413]">
                      {node.label}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#575652]">
                      {node.tech}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#575652]">
                      {node.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Tech Stack Table */}
            <div className="border-b border-[#e5e5e0] p-6">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                Recommended Tech Stack
              </h3>
              <div className="mt-3 divide-y divide-[#f4f4f0] rounded-md border border-[#e5e5e0]">
                {stackGroups.map((group) => (
                  <div
                    key={group.label}
                    className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="w-24 shrink-0 text-xs font-medium text-[#575652]">
                      {group.label}
                    </span>
                    <div className="flex flex-wrap gap-1.5 sm:justify-end">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded border border-[#e5e5e0] bg-[#fbfbf9] px-2 py-0.5 font-mono text-[11px] text-[#141413]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sprint Delivery Roadmap */}
            <div className="border-b border-[#e5e5e0] p-6">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                Sprint Delivery Roadmap
              </h3>
              <div className="mt-3 space-y-2.5">
                {blueprint.phases.map((phase) => (
                  <div
                    key={phase.phase}
                    className="flex flex-col gap-1.5 rounded-md border border-[#e5e5e0] bg-[#fbfbf9] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#141413]">
                        {phase.phase}
                      </div>
                      <div className="mt-0.5 text-xs text-[#575652]">
                        {phase.deliverable}
                      </div>
                    </div>
                    <span className="shrink-0 self-start rounded border border-[#e5e5e0] bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141413] sm:self-center">
                      {phase.durationWeeks} wk{phase.durationWeeks > 1 ? "s" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Architecture Risks & Mitigations */}
            <div className="p-6">
              <div className="rounded-md border-l-2 border-[#b45309] bg-amber-50/60 p-4">
                <h3 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b45309]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Architecture Risks &amp; Mitigations
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {blueprint.riskAndMitigations.map((risk) => (
                    <li key={risk} className="text-xs leading-relaxed text-[#575652]">
                      &bull; {risk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grounded Evaluation Context: Why We Built This for cynbit.in */}
      <section className="mt-12 rounded-lg border border-[#e5e5e0] bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8a8882]">
              Website Audit &amp; Prototype Rationale
            </p>
            <h2 className="mt-1.5 text-lg font-bold text-[#141413]">
              Why this improves cynbit.in
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#575652]">
              Cynbit Technologies delivers autonomous AI agents, custom LLM systems, and
              full-stack cloud platforms—yet prospective clients currently hit a generic
              contact form with no technical scoping guidance.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
            <div className="rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-4">
              <div className="font-mono text-[11px] font-semibold text-[#1d4ed8]">
                01 &middot; USER PERSPECTIVE
              </div>
              <div className="mt-1 text-xs font-semibold text-[#141413]">
                Eliminates Scope Ambiguity
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#575652]">
                Founders and ops leads get an instant, realistic timeline, budget range, and
                stack breakdown in under 60 seconds before booking a discovery call.
              </p>
            </div>
            <div className="rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-4">
              <div className="font-mono text-[11px] font-semibold text-[#1d4ed8]">
                02 &middot; DEVELOPER PERSPECTIVE
              </div>
              <div className="mt-1 text-xs font-semibold text-[#141413]">
                Structured Engineering Triage
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#575652]">
                Every submission enters the{" "}
                <Link href="/hub" className="font-medium text-[#141413] underline">
                  Inquiry Hub
                </Link>{" "}
                with a tracking ID (<code className="font-mono text-[11px]">CYN-XXXX</code>),
                compliance tier, and architecture layers.
              </p>
            </div>
            <div className="rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-4">
              <div className="font-mono text-[11px] font-semibold text-[#1d4ed8]">
                03 &middot; FULL-STACK ARCHITECTURE
              </div>
              <div className="mt-1 text-xs font-semibold text-[#141413]">
                Validated API &amp; Persistence
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#575652]">
                Powered by Next.js App Router, Zod-validated route handlers (
                <code className="font-mono text-[11px]">/api/estimate</code>,{" "}
                <code className="font-mono text-[11px]">/api/inquiries</code>), and
                serverless-safe JSON persistence.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
