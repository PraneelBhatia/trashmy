"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { MinimalProgress } from "@/components/audit/minimal-progress";
import { MinimalReport } from "@/components/audit/minimal-report";
import { resolveTestUrl, useAuditStream } from "@/hooks/use-audit-stream";

const PHASE_LABEL = {
  connecting: "Connecting",
  crawling: "Scanning",
  swarming: "Testing",
  reporting: "Report",
  done: "Done",
} as const;

export default function TestPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const testId = params.id as string;
  const isEbayDemo = testId === "ebay";
  const isDemo = testId === "demo" || isEbayDemo;
  const testUrl = resolveTestUrl(testId, searchParams.get("url"));

  const {
    phase,
    agents,
    logs,
    crawlData,
    report,
    elapsed,
    issueCount,
    doneCount,
    expectedAgentCount,
    liveScreenshot,
  } = useAuditStream(testId, testUrl, isDemo, isEbayDemo);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(`${window.location.origin}/test/${testId}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }, [testId]);

  const handleCopyFixPrompt = useCallback(() => {
    navigator.clipboard.writeText(report?.fix_prompt || "");
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  }, [report?.fix_prompt]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-base)] text-black">
      <header className="sticky top-0 z-10 border-b border-black bg-[var(--bg-base)] px-6 py-5 flex items-center justify-between gap-4">
        <Link href="/" className="text-sm font-mono font-medium tracking-tight no-underline text-black">
          trashmy.tech
        </Link>
        <div className="flex items-center gap-4 text-xs font-mono text-neutral-500">
          {testUrl ? (
            <span className="hidden sm:inline truncate max-w-[14rem]">{testUrl.replace(/^https?:\/\//, "")}</span>
          ) : null}
          <span>{PHASE_LABEL[phase]}</span>
          <span className="tabular-nums text-neutral-600">
            {Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, "0")}
          </span>
        </div>
      </header>

      <main className="flex-1 px-6 py-10">
        {phase === "done" && report ? (
          <MinimalReport
            report={report}
            testUrl={testUrl}
            elapsed={elapsed}
            issueCount={issueCount}
            agents={agents}
            onCopyLink={handleCopyLink}
            onCopyFixPrompt={handleCopyFixPrompt}
            copiedLink={copiedLink}
            copiedPrompt={copiedPrompt}
          />
        ) : (
          <MinimalProgress
            phase={phase}
            testUrl={testUrl}
            crawlData={crawlData}
            agents={agents}
            doneCount={doneCount}
            expectedAgentCount={expectedAgentCount}
            logs={logs}
            screenshotB64={liveScreenshot}
          />
        )}
      </main>

      <footer className="px-6 py-4 border-t border-black text-xs text-neutral-500 font-mono">
        Accessibility, UX, security, performance
      </footer>
    </div>
  );
}
