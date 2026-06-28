"use client";

import { useState } from "react";
import type { AgentData, CrawlData, LogEntry, Phase } from "@/lib/audit-types";
import { agentStatusLabel } from "@/lib/audit-types";
import { PersonaAvatar } from "@/components/personas/persona-avatar";
import { PersonaDetailPanel } from "@/components/audit/persona-detail-panel";
import { PersonasIntro } from "@/components/personas/personas-intro";

const PHASE_LABEL: Record<Phase, string> = {
  connecting: "Connecting",
  crawling: "Scanning site",
  swarming: "Running personas",
  reporting: "Building report",
  done: "Complete",
};

interface MinimalProgressProps {
  phase: Phase;
  testUrl: string;
  crawlData: CrawlData | null;
  agents: Map<string, AgentData>;
  doneCount: number;
  expectedAgentCount: number;
  logs: LogEntry[];
  screenshotB64: string | null;
}

export function MinimalProgress({
  phase,
  testUrl,
  crawlData,
  agents,
  doneCount,
  expectedAgentCount,
  logs,
  screenshotB64,
}: MinimalProgressProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const agentList = [...agents.values()].sort((a, b) => {
    const order = { running: 0, blocked: 1, stuck: 2, struggled: 3, complete: 4, waiting: 5 };
    return (order[a.status] ?? 5) - (order[b.status] ?? 5);
  });

  const selectedAgent = selectedId ? agents.get(selectedId) ?? null : null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="border border-black px-4 py-3 text-sm font-mono truncate">{testUrl || "…"}</div>

      <div>
        <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-2">Status</p>
        <p className="text-lg font-medium">{PHASE_LABEL[phase]}</p>
        {phase === "swarming" && expectedAgentCount > 0 ? (
          <p className="text-sm text-neutral-600 font-mono mt-1">
            {doneCount} / {expectedAgentCount} personas done
          </p>
        ) : null}
        {phase === "reporting" ? (
          <p className="text-sm text-neutral-600 font-mono mt-2 leading-relaxed">
            Writing your report. It will appear on this page when ready, usually under a minute.
          </p>
        ) : null}
        {crawlData ? (
          <p className="text-sm text-neutral-600 font-mono mt-2">
            {crawlData.links_count ?? 0} links · {crawlData.forms_count ?? 0} forms ·{" "}
            {crawlData.accessibility_violations_count ?? 0} a11y issues
          </p>
        ) : null}
      </div>

      {screenshotB64 && !selectedAgent ? (
        <div className="border border-neutral-300">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/jpeg;base64,${screenshotB64}`}
            alt="Live browser preview"
            className="w-full h-auto max-h-64 object-contain object-top bg-neutral-50"
          />
        </div>
      ) : null}

      {agentList.length > 0 ? (
        <div>
          <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-3">Personas</p>
          <PersonasIntro className="mb-4" />
          <p className="text-xs text-neutral-500 mb-3">Tap one to watch their steps live.</p>
          <ul className="border border-neutral-200 divide-y divide-neutral-200">
            {agentList.map((a) => {
              const isSelected = selectedId === a.id;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(isSelected ? null : a.id)}
                    className={`w-full px-3 py-2 flex items-center gap-3 text-sm text-left transition-colors ${
                      isSelected ? "bg-neutral-100" : "hover:bg-neutral-50"
                    }`}
                  >
                    <PersonaAvatar id={a.id} name={a.name} category={a.category} size={28} />
                    <span className="truncate flex-1 min-w-0">
                      <span className="block truncate">{a.name}</span>
                      {a.description ? (
                        <span className="block truncate text-xs text-neutral-500 mt-0.5">
                          {a.description.split("\n")[0]}
                        </span>
                      ) : null}
                    </span>
                    {a.steps.length > 0 ? (
                      <span className="font-mono text-xs text-neutral-400 tabular-nums shrink-0">
                        {a.steps.length} steps
                      </span>
                    ) : null}
                    <span className="font-mono text-xs uppercase text-neutral-500 shrink-0">
                      {agentStatusLabel(a)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {selectedAgent ? (
        <PersonaDetailPanel agent={selectedAgent} onClose={() => setSelectedId(null)} />
      ) : null}

      {logs.length > 0 ? (
        <div>
          <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-2">Log</p>
          <div className="border border-neutral-200 max-h-40 overflow-y-auto font-mono text-xs">
            {logs.slice(0, 12).map((log, i) => (
              <div key={i} className="px-3 py-1.5 border-b border-neutral-100 text-neutral-600">
                <span className="text-neutral-400 mr-2">{log.time}</span>
                {log.message}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
