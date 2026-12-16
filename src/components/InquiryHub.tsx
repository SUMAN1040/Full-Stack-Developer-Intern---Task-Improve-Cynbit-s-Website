"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  Building2,
  Mail,
  Plus,
  Save,
  CheckCircle2,
} from "lucide-react";
import type { InquiryStatus, TechnicalInquiry } from "@/lib/types";

const STATUS_BADGES: Record<InquiryStatus, string> = {
  new: "border-blue-200 bg-blue-50 text-blue-700",
  reviewing: "border-amber-200 bg-amber-50 text-amber-800",
  scoped: "border-emerald-200 bg-emerald-50 text-emerald-800",
  archived: "border-[#e5e5e0] bg-[#f4f4f0] text-[#575652]",
};

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function InquiryHub() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [inquiries, setInquiries] = useState<TechnicalInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const res = await fetch(`/api/inquiries?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { inquiries: TechnicalInquiry[] };
        setInquiries(data.inquiries);
        setSelectedId((prev) => {
          if (prev && data.inquiries.some((i) => i.id === prev)) return prev;
          return data.inquiries[0]?.id ?? null;
        });
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchInquiries();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchInquiries]);

  const selected = useMemo(
    () => inquiries.find((i) => i.id === selectedId) ?? null,
    [inquiries, selectedId]
  );

  const notesDraft = selected
    ? (notesById[selected.id] ?? selected.internalNotes ?? "")
    : "";

  const handleUpdate = async (patch: { status?: InquiryStatus; internalNotes?: string }) => {
    if (!selected) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/inquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = (await res.json()) as { inquiry: TechnicalInquiry };
        setInquiries((prev) =>
          prev.map((item) => (item.id === data.inquiry.id ? data.inquiry : item))
        );
        setSaveMessage("Saved");
        setTimeout(() => setSaveMessage(null), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const total = inquiries.length;
    const active = inquiries.filter((i) => i.status === "new" || i.status === "reviewing").length;
    const scoped = inquiries.filter((i) => i.status === "scoped").length;
    const pipelineMin = inquiries.reduce(
      (acc, i) => acc + i.blueprint.estimatedBudgetUsd.min,
      0
    );
    return { total, active, scoped, pipelineMin };
  }, [inquiries]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#e5e5e0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8a8882]">
            Internal Engineering Triage
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
            Technical Inquiry Hub
          </h1>
          <p className="mt-1 text-sm text-[#575652]">
            Review incoming architecture briefs, inspect estimated scope, and log engineering notes.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 self-start rounded-md bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          New Scope Brief
        </Link>
      </div>

      {/* Summary Metrics */}
      <div className="mb-6 grid grid-cols-2 overflow-hidden rounded-lg border border-[#e5e5e0] bg-white sm:grid-cols-4">
        <div className="border-b border-r border-[#e5e5e0] p-4 sm:border-b-0">
          <div className="text-xs font-medium text-[#575652]">Matching Inquiries</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#141413]">{stats.total}</div>
        </div>
        <div className="border-b border-[#e5e5e0] p-4 sm:border-b-0 sm:border-r">
          <div className="text-xs font-medium text-[#575652]">Pending Triage</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#1d4ed8]">{stats.active}</div>
        </div>
        <div className="border-r border-[#e5e5e0] p-4">
          <div className="text-xs font-medium text-[#575652]">Scoped &amp; Ready</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#15803d]">{stats.scoped}</div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-[#575652]">Pipeline Floor</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#141413]">
            {formatUsd(stats.pipelineMin)}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-lg border border-[#e5e5e0] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8882]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by tracking ID (e.g. CYN-8421), company, or goal..."
            className="w-full rounded-md border border-[#e5e5e0] bg-[#fbfbf9] py-2 pl-9 pr-3 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "new", "reviewing", "scoped", "archived"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                statusFilter === status
                  ? "bg-[#141413] text-white"
                  : "text-[#575652] hover:bg-[#f4f4f0] hover:text-[#141413]"
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void fetchInquiries()}
            aria-label="Refresh inquiries"
            className="ml-1 rounded-md border border-[#e5e5e0] p-1.5 text-[#575652] hover:bg-[#f4f4f0] hover:text-[#141413] cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Master-Detail View */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* List */}
        <div className="space-y-2.5 lg:col-span-5">
          {inquiries.length === 0 ? (
            <div className="rounded-lg border border-[#e5e5e0] bg-white p-8 text-center text-sm text-[#575652]">
              No inquiries match the current filter.
            </div>
          ) : (
            inquiries.map((item) => {
              const active = item.id === selected?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setSaveMessage(null);
                  }}
                  className={`w-full rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-[#1d4ed8] bg-white ring-1 ring-[#1d4ed8]"
                      : "border-[#e5e5e0] bg-white hover:border-[#d4d3cc]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1d4ed8]">
                      {item.trackingCode}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_BADGES[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#141413]">
                    {item.contact.company} &mdash; {item.contact.name}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#575652]">
                    {item.input.projectGoal}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#f4f4f0] pt-2.5 text-[11px] text-[#575652]">
                    <span>{item.blueprint.trackLabel}</span>
                    <span className="font-mono font-medium text-[#141413]">
                      {formatUsd(item.blueprint.estimatedBudgetUsd.min)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-7">
          {selected ? (
            <div className="rounded-lg border border-[#e5e5e0] bg-white p-6 space-y-6">
              <div className="flex flex-col gap-3 border-b border-[#e5e5e0] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1d4ed8]">
                      {selected.trackingCode}
                    </span>
                    <span className="text-xs text-[#d4d3cc]">|</span>
                    <span className="text-xs text-[#8a8882]">
                      {new Date(selected.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[#141413]">
                    {selected.contact.company}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#575652]">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-[#8a8882]" />
                      {selected.contact.name}
                      {selected.contact.role ? ` (${selected.contact.role})` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#8a8882]" />
                      {selected.contact.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="status-select" className="text-xs font-medium text-[#575652]">
                    Status:
                  </label>
                  <select
                    id="status-select"
                    value={selected.status}
                    disabled={saving}
                    onChange={(e) =>
                      void handleUpdate({ status: e.target.value as InquiryStatus })
                    }
                    className="rounded-md border border-[#d4d3cc] bg-[#fbfbf9] px-2.5 py-1.5 text-xs font-medium text-[#141413] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
                  >
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="scoped">Scoped</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                  Client Objective
                </h3>
                <p className="mt-2 rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-3.5 text-sm leading-relaxed text-[#141413]">
                  {selected.input.projectGoal}
                </p>
              </div>

              <div className="grid grid-cols-2 overflow-hidden rounded-md border border-[#e5e5e0] sm:grid-cols-3">
                <div className="border-b border-r border-[#e5e5e0] p-3 sm:border-b-0">
                  <div className="text-[11px] text-[#575652]">Timeline</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#141413]">
                    {selected.blueprint.estimatedWeeks.min}-
                    {selected.blueprint.estimatedWeeks.max} weeks
                  </div>
                </div>
                <div className="border-b border-[#e5e5e0] p-3 sm:border-b-0 sm:border-r">
                  <div className="text-[11px] text-[#575652]">Budget Range</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-[#141413]">
                    {formatUsd(selected.blueprint.estimatedBudgetUsd.min)} &ndash;{" "}
                    {formatUsd(selected.blueprint.estimatedBudgetUsd.max)}
                  </div>
                </div>
                <div className="col-span-2 p-3 sm:col-span-1">
                  <div className="text-[11px] text-[#575652]">Scale &amp; Compliance</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold uppercase text-[#15803d]">
                    {selected.input.scale} / {selected.input.compliance}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]">
                  Auto-Generated Architecture Layers
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {selected.blueprint.nodes.map((node) => (
                    <div
                      key={node.id}
                      className="rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-3"
                    >
                      <div className="font-mono text-[10px] font-semibold uppercase text-[#1d4ed8]">
                        {node.layer}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#141413]">
                        {node.label}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#575652]">
                        {node.tech}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Internal Engineering Notes */}
              <div className="border-t border-[#e5e5e0] pt-5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="internal-notes"
                    className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8a8882]"
                  >
                    Internal Engineering &amp; Scoping Notes
                  </label>
                  {saveMessage && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803d]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {saveMessage}
                    </span>
                  )}
                </div>
                <textarea
                  id="internal-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) =>
                    setNotesById((prev) => ({
                      ...prev,
                      [selected.id]: e.target.value,
                    }))
                  }
                  placeholder="Add architecture notes, assigned architect, or follow-up action items..."
                  className="mt-2 w-full rounded-md border border-[#e5e5e0] bg-[#fbfbf9] p-3 text-xs text-[#141413] placeholder-[#8a8882] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleUpdate({ internalNotes: notesDraft })}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#d4d3cc] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#f4f4f0] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#e5e5e0] bg-white p-10 text-center text-sm text-[#575652]">
              Select an inquiry from the list to inspect its architecture brief.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
