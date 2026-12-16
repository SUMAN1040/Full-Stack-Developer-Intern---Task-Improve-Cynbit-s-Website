import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { generateArchitectureBlueprint } from "./architect";
import type { ArchitectInput, InquiryStatus, TechnicalInquiry } from "./types";

function getStorePath(): string {
  if (process.env.DATA_FILE_PATH) {
    return process.env.DATA_FILE_PATH;
  }
  if (process.env.VERCEL) {
    return "/tmp/cynbit-inquiries.json";
  }
  return path.join(process.cwd(), "data", "inquiries.json");
}

function createSeedInquiries(): TechnicalInquiry[] {
  const samples: Array<{
    trackingCode: string;
    status: InquiryStatus;
    hoursAgo: number;
    contact: TechnicalInquiry["contact"];
    input: ArchitectInput;
    internalNotes?: string;
  }> = [
    {
      trackingCode: "CYN-8421",
      status: "scoped",
      hoursAgo: 18,
      contact: {
        name: "Aarav Mehta",
        email: "aarav@finscale.io",
        company: "FinScale Ops",
        role: "VP of Engineering",
      },
      input: {
        track: "ai-agents",
        scale: "growth",
        compliance: "soc2-gdpr",
        integrations: ["crm-erp", "slack-teams", "webhooks-api"],
        projectGoal:
          "Autonomous L1/L2 fintech support and dispute-triage agent integrated with HubSpot and Slack escalation.",
        monthlyOpsHoursSaved: 320,
      },
      internalNotes: "High-priority fintech lead. Architecture reviewed by Mohak's team; ready for Sprint 1 proposal.",
    },
    {
      trackingCode: "CYN-8419",
      status: "reviewing",
      hoursAgo: 42,
      contact: {
        name: "Elena Rostova",
        email: "elena@medvault.health",
        company: "MedVault Diagnostics",
        role: "CTO",
      },
      input: {
        track: "llm-integration",
        scale: "enterprise",
        compliance: "hipaa-iso",
        integrations: ["vector-db", "sso-rbac"],
        projectGoal:
          "Private RAG clinical protocol assistant with strict RBAC document permissions and verifiable page citations.",
        monthlyOpsHoursSaved: 240,
      },
      internalNotes: "Requires VPC-isolated Qdrant deployment and SAML SSO.",
    },
    {
      trackingCode: "CYN-8415",
      status: "new",
      hoursAgo: 76,
      contact: {
        name: "Rohan Kapoor",
        email: "rohan@shipfast.dev",
        company: "ShipFast Logistics",
        role: "Founder",
      },
      input: {
        track: "saas-platform",
        scale: "mvp",
        compliance: "standard",
        integrations: ["stripe-billing", "webhooks-api"],
        projectGoal:
          "Multi-tenant freight analytics portal with usage-based Stripe billing and carrier webhook ingestion.",
        monthlyOpsHoursSaved: 110,
      },
    },
  ];

  return samples.map((s, idx) => {
    const createdAt = new Date(Date.now() - s.hoursAgo * 3600_000).toISOString();
    return {
      id: `seed-${idx + 1}`,
      trackingCode: s.trackingCode,
      createdAt,
      updatedAt: createdAt,
      status: s.status,
      contact: s.contact,
      input: s.input,
      blueprint: generateArchitectureBlueprint(s.input),
      internalNotes: s.internalNotes,
    };
  });
}

let memoryCache: TechnicalInquiry[] | null = null;

async function readStore(): Promise<TechnicalInquiry[]> {
  const filePath = getStorePath();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, "utf-8");
    const parsed = JSON.parse(raw) as TechnicalInquiry[];
    memoryCache = parsed;
    return parsed;
  } catch {
    if (memoryCache) {
      return memoryCache;
    }
    const seeded = createSeedInquiries();
    memoryCache = seeded;
    await writeStore(seeded);
    return seeded;
  }
}

async function writeStore(items: TechnicalInquiry[]): Promise<void> {
  memoryCache = items;
  const filePath = getStorePath();
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(/*turbopackIgnore: true*/ filePath, JSON.stringify(items, null, 2), "utf-8");
  } catch {
    // Fallback gracefully to in-memory cache if filesystem is read-only
  }
}

export async function listInquiries(): Promise<TechnicalInquiry[]> {
  const items = await readStore();
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getInquiryByIdOrCode(idOrCode: string): Promise<TechnicalInquiry | null> {
  const items = await readStore();
  const normalized = idOrCode.trim().toLowerCase();
  return (
    items.find(
      (item) =>
        item.id.toLowerCase() === normalized ||
        item.trackingCode.toLowerCase() === normalized
    ) ?? null
  );
}

export async function createInquiry(params: {
  contact: TechnicalInquiry["contact"];
  input: ArchitectInput;
}): Promise<TechnicalInquiry> {
  const items = await readStore();
  const now = new Date().toISOString();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const inquiry: TechnicalInquiry = {
    id: crypto.randomUUID(),
    trackingCode: `CYN-${randomDigits}`,
    createdAt: now,
    updatedAt: now,
    status: "new",
    contact: params.contact,
    input: params.input,
    blueprint: generateArchitectureBlueprint(params.input),
  };
  await writeStore([inquiry, ...items]);
  return inquiry;
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; internalNotes?: string }
): Promise<TechnicalInquiry | null> {
  const items = await readStore();
  const idx = items.findIndex((item) => item.id === id || item.trackingCode === id);
  if (idx === -1) {
    return null;
  }
  const updated: TechnicalInquiry = {
    ...items[idx],
    status: patch.status ?? items[idx].status,
    internalNotes:
      patch.internalNotes !== undefined ? patch.internalNotes : items[idx].internalNotes,
    updatedAt: new Date().toISOString(),
  };
  const next = [...items];
  next[idx] = updated;
  await writeStore(next);
  return updated;
}

