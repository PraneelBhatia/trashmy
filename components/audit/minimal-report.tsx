"use client";

import Link from "next/link";
import { useState } from "react";
import type { AgentData, Report } from "@/lib/audit-types";
import { reportGrade, reportScore } from "@/lib/audit-types";
import { PersonaDetailPanel } from "@/components/audit/persona-detail-panel";
import { PersonasIntro } from "@/components/personas/personas-intro";
import { PersonaAvatar } from "@/components/personas/persona-avatar";
import { SupportTip } from "@/components/support-tip";

const CAT_LABELS: Record<string, string> = {
  accessibility: "Accessibility",
  seo: "SEO",
  performance: "Performance",
  content: "Content",
  security: "Security",
  ux: "UX",
  usability: "Usability",
  mobile: "Mobile",
};

function categoryLabel(key: string): string {
  return CAT_LABELS[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface MinimalReportProps {
  report: Report;
  testUrl: string;
  elapsed: number;
  issueCount: number;
  agents: Map<string, AgentData>;
  onCopyLink: () => void;
  onCopyFixPrompt: () => void;
  copiedLink: boolean;
  copiedPrompt: boolean;
}

export function MinimalReport({
  report,
  testUrl,
  elapsed,
  issueCount,
  agents,
  onCopyLink,
  onCopyFixPrompt,
  copiedLink,
  copiedPrompt,
}: MinimalReportProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const score = reportScore(report);
  const grade = reportGrade(report);
  const summary =
    report.the_one_thing ||
    report.consolidated?.executive_narrative ||
    report.narrative?.executive_summary ||
    report.score?.reasoning ||
    "";

  const topIssues = report.narrative?.top_issues?.slice(0, 8) ?? [];
  const quickWins = report.quick_wins?.slice(0, 5) ?? [];
  const verdicts = report.narrative?.persona_verdicts?.slice(0, 12) ?? [];
  const agentList = [...agents.values()];
  const selectedAgent = selectedId ? agents.get(selectedId) ?? null : null;

  function resolveAgentId(personaId?: string, personaName?: string): string | null {
    if (personaId && agents.has(personaId)) return personaId;
    const byName = agentList.find((a) => a.name === personaName);
    return byName?.id ?? personaId ?? null;
  }
  const categories = report.category_scores
    ? Object.entries(report.category_scores).sort(([, a], [, b]) => a.score - b.score)
    : [];

  return (
    <div className="max-w-2xl mx-auto pb-8 space-y-10">
      <section className="border border-black p-6 sm:p-8">
        {testUrl ? (
          <p className="text-xs font-mono text-neutral-500 mb-4 truncate">{testUrl}</p>
        ) : null}
        <p className="text-xs font-mono text-neutral-500 uppercase tracking-wide mb-4">Score</p>
        <div className="flex flex-wrap items-end gap-6">
          <div className="flex items-baseline gap-3">
            <span className="text-6xl sm:text-7xl font-medium tabular-nums leading-none">{score}</span>
            <span className="text-2xl font-mono text-neutral-500">/100</span>
          </div>
          <span className="text-4xl font-mono border border-black px-4 py-2">{grade}</span>
        </div>
        <p className="mt-4 text-sm text-neutral-600 font-mono">
          {report.stats?.total ?? agentList.length} personas · {issueCount} issues · {elapsed}s
          {report.audit_mode ? ` · ${report.audit_mode}` : ""}
        </p>
      </section>

      {summary ? (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-3">Summary</h2>
          <p className="text-base sm:text-lg leading-relaxed">{summary}</p>
        </section>
      ) : null}

      {categories.length > 0 ? (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-4">Categories</h2>
          <ul className="space-y-3">
            {categories.map(([cat, cs]) => (
              <li key={cat}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{categoryLabel(cat)}</span>
                  <span className="font-mono tabular-nums">{Math.round(cs.score)}</span>
                </div>
                <div className="h-1.5 bg-neutral-200">
                  <div
                    className="h-full bg-black transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, cs.score))}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {topIssues.length > 0 ? (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-4">Top issues</h2>
          <ol className="space-y-5">
            {topIssues.map((issue) => (
              <li key={issue.rank} className="text-sm leading-relaxed">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-mono text-neutral-400 tabular-nums">{issue.rank}.</span>
                  <span className="font-medium">{issue.title}</span>
                  <span className="text-neutral-500 font-mono text-xs uppercase">{issue.severity}</span>
                </div>
                <p className="text-neutral-600 mt-1 pl-5">{issue.description}</p>
                {issue.fix ? (
                  <p className="text-neutral-800 mt-2 pl-5 text-xs font-mono border-l-2 border-neutral-300 ml-1">
                    Fix: {issue.fix}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {quickWins.length > 0 ? (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-4">Quick wins</h2>
          <ul className="space-y-3">
            {quickWins.map((qw, i) => (
              <li key={i} className="border border-neutral-300 p-3 text-sm">
                <p className="font-medium">{qw.action}</p>
                <p className="text-neutral-600 mt-1">{qw.details}</p>
                <p className="text-xs font-mono text-neutral-500 mt-2">{qw.difficulty}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {(verdicts.length > 0 || agentList.length > 0) && (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-3">Personas</h2>
          <PersonasIntro className="mb-4" />
          <p className="text-xs text-neutral-500 mb-4">Tap one to see their steps and findings.</p>
          <ul className="divide-y divide-neutral-200 border border-neutral-200">
            {(verdicts.length > 0
              ? verdicts.map((v) => {
                  const agentKey = resolveAgentId(v.persona_id, v.persona_name);
                  const hasDetail = agentKey != null && agents.has(agentKey);
                  return (
                    <li key={v.persona_name}>
                      <button
                        type="button"
                        disabled={!hasDetail}
                        onClick={() => hasDetail && setSelectedId(selectedId === agentKey ? null : agentKey)}
                        className={`w-full p-3 text-sm flex gap-3 text-left ${
                          hasDetail ? "hover:bg-neutral-50 cursor-pointer" : "cursor-default"
                        } ${selectedId === agentKey ? "bg-neutral-100" : ""}`}
                      >
                        <PersonaAvatar
                          id={v.persona_id}
                          name={v.persona_name}
                          category={v.category}
                          size={36}
                          className="mt-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2">
                            <span className="font-medium">{v.persona_name}</span>
                            <span className="font-mono text-xs uppercase text-neutral-500 shrink-0">{v.outcome}</span>
                          </div>
                          {v.narrative ? (
                            <p className="text-neutral-600 mt-1 text-xs leading-relaxed">{v.narrative}</p>
                          ) : null}
                        </div>
                      </button>
                    </li>
                  );
                })
              : agentList.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(selectedId === a.id ? null : a.id)}
                      className={`w-full p-3 text-sm flex gap-3 text-left hover:bg-neutral-50 ${
                        selectedId === a.id ? "bg-neutral-100" : ""
                      }`}
                    >
                      <PersonaAvatar id={a.id} name={a.name} category={a.category} size={36} className="mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2">
                          <span className="font-medium">{a.name}</span>
                          <span className="font-mono text-xs uppercase text-neutral-500">{a.outcome ?? a.status}</span>
                        </div>
                        <p className="text-neutral-600 mt-1 text-xs">{a.description}</p>
                      </div>
                    </button>
                  </li>
                )))}
          </ul>
          {selectedAgent ? (
            <div className="mt-4">
              <PersonaDetailPanel agent={selectedAgent} onClose={() => setSelectedId(null)} />
            </div>
          ) : null}
        </section>
      )}

      {report.fix_prompt ? (
        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-3">Fix prompt</h2>
          <button
            type="button"
            onClick={onCopyFixPrompt}
            className="w-full border border-black px-4 py-2 text-sm font-mono hover:bg-black hover:text-white transition-colors"
          >
            {copiedPrompt ? "Copied" : "Copy fix prompt for your AI editor"}
          </button>
        </section>
      ) : null}

      <SupportTip variant="report" />

      <footer className="flex flex-wrap gap-3 pt-4 border-t border-black">
        <Link
          href="/"
          className="border border-black px-4 py-2 text-sm font-mono hover:bg-black hover:text-white transition-colors"
        >
          Test another site
        </Link>
        <button
          type="button"
          onClick={onCopyLink}
          className="border border-neutral-400 px-4 py-2 text-sm font-mono text-neutral-700 hover:border-black hover:text-black transition-colors"
        >
          {copiedLink ? "Link copied" : "Copy report link"}
        </button>
      </footer>
    </div>
  );
}
