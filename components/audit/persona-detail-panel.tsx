"use client";

import type { AgentData } from "@/lib/audit-types";
import { agentStatusLabel } from "@/lib/audit-types";
import { PersonaAvatar } from "@/components/personas/persona-avatar";
import { personaCategoryBlurb } from "@/lib/persona-copy";

interface PersonaDetailPanelProps {
  agent: AgentData;
  onClose: () => void;
}

function formatCategory(category: string): string {
  return category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function PersonaDetailPanel({ agent, onClose }: PersonaDetailPanelProps) {
  const screenshot = agent.latestScreenshot;
  const status = agentStatusLabel(agent);

  return (
    <div className="border border-black bg-white">
      <div className="px-4 py-3 border-b border-neutral-200 flex items-start gap-3">
        <PersonaAvatar id={agent.id} name={agent.name} category={agent.category} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h3 className="font-medium text-sm">{agent.name}</h3>
            {agent.age != null ? (
              <span className="text-xs font-mono text-neutral-500">{agent.age}</span>
            ) : null}
            <span className="text-xs font-mono uppercase text-neutral-500">{status}</span>
          </div>
          <p className="text-xs font-mono text-neutral-500 mt-0.5">{formatCategory(agent.category)}</p>
          <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
            {personaCategoryBlurb(agent.category)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-mono text-neutral-500 hover:text-black px-2 py-1 border border-neutral-300 hover:border-black shrink-0"
        >
          Close
        </button>
      </div>

      {agent.description ? (
        <p className="px-4 py-3 text-sm text-neutral-700 border-b border-neutral-200 leading-relaxed line-clamp-4">
          {agent.description.split("\n")[0]}
        </p>
      ) : null}

      {agent.currentAction && agent.status === "running" ? (
        <p className="px-4 py-2 text-xs font-mono text-neutral-600 border-b border-neutral-200">
          Now: {agent.currentAction}
        </p>
      ) : null}

      {screenshot ? (
        <div className="border-b border-neutral-200 bg-neutral-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/jpeg;base64,${screenshot}`}
            alt={`${agent.name} browser view`}
            className="w-full h-auto max-h-48 object-contain object-top"
          />
        </div>
      ) : null}

      <div className="px-4 py-3">
        <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-2">
          Steps {agent.steps.length > 0 ? `(${agent.steps.length})` : ""}
        </p>
        {agent.steps.length > 0 ? (
          <ol className="space-y-2 max-h-56 overflow-y-auto font-mono text-xs">
            {[...agent.steps].reverse().map((step) => (
              <li key={step.step} className="border-l-2 border-neutral-300 pl-3 py-0.5">
                <span className="text-neutral-400 tabular-nums">{step.step}.</span>{" "}
                <span className="font-medium">{step.action}</span>
                {step.target ? <span className="text-neutral-600"> → {step.target}</span> : null}
                {step.result ? (
                  <p className="text-neutral-500 mt-0.5 leading-relaxed">{step.result}</p>
                ) : null}
              </li>
            ))}
          </ol>
        ) : agent.status === "waiting" ? (
          <p className="text-xs text-neutral-500 font-mono">Waiting to start…</p>
        ) : agent.status === "running" ? (
          <p className="text-xs text-neutral-500 font-mono">Browsing… steps appear here live.</p>
        ) : (
          <p className="text-xs text-neutral-500 font-mono">No steps recorded.</p>
        )}
      </div>

      {agent.findings.length > 0 ? (
        <div className="px-4 py-3 border-t border-neutral-200">
          <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-2">
            Findings ({agent.findings.length})
          </p>
          <ul className="space-y-2 text-xs">
            {agent.findings.map((f, i) => (
              <li key={i} className="border border-neutral-200 p-2">
                <span className="font-medium">{f.title}</span>
                <p className="text-neutral-600 mt-1">{f.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {agent.timeMs != null && agent.timeMs > 0 ? (
        <p className="px-4 py-2 border-t border-neutral-200 text-xs font-mono text-neutral-500">
          {Math.round(agent.timeMs / 1000)}s · {agent.issuesFound ?? 0} issues
        </p>
      ) : null}
    </div>
  );
}
