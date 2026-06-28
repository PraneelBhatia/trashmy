"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL, WS_URL } from "@/lib/config";
import type {
  AgentData,
  CrawlData,
  Finding,
  LogEntry,
  Phase,
  Report,
  StepData,
} from "@/lib/audit-types";
import { mapAgentOutcome } from "@/lib/audit-types";
import { DEMO_AGENTS, DEMO_CRAWL_DATA, DEMO_LOGS, DEMO_REPORT, DEMO_URL } from "@/lib/demo-data";
import { EBAY_AGENTS, EBAY_CRAWL_DATA, EBAY_LOGS, EBAY_REPORT, EBAY_URL } from "@/lib/ebay-demo-data";

function timestamp() {
  return new Date().toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function useAuditStream(testId: string, testUrl: string, isDemo: boolean, isEbayDemo: boolean) {
  const [phase, setPhase] = useState<Phase>("connecting");
  const [agents, setAgents] = useState<Map<string, AgentData>>(new Map());
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [crawlData, setCrawlData] = useState<CrawlData | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [issueCount, setIssueCount] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [expectedAgentCount, setExpectedAgentCount] = useState(0);
  const [liveScreenshot, setLiveScreenshot] = useState<string | null>(null);
  const startTime = useRef(Date.now());

  const addLog = useCallback((level: LogEntry["level"], message: string) => {
    setLogs((prev) => [{ time: timestamp(), level, message }, ...prev]);
  }, []);

  useEffect(() => {
    if (phase === "done") return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (isDemo) return;
    let cancelled = false;

    async function loadExisting() {
      try {
        const res = await fetch(`${API_URL}/v1/tests/${testId}`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data.status === "complete" && data.report) {
          setReport(data.report as Report);
          setPhase("done");
          addLog("success", "report loaded");
        } else if (data.status === "reporting") {
          setPhase("reporting");
        } else if (data.status === "swarming") {
          setPhase("swarming");
        } else if (data.status === "crawling") {
          setPhase("crawling");
        }
        if (data.crawl_data) setCrawlData(data.crawl_data as CrawlData);
      } catch {
        /* backend may be starting */
      }
    }

    loadExisting();
    return () => {
      cancelled = true;
    };
  }, [testId, isDemo, addLog]);

  useEffect(() => {
    if (isDemo || phase === "done") return;
    const poll = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/v1/tests/${testId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === "complete" && data.report) {
          setReport(data.report as Report);
          setPhase("done");
          addLog("success", "report ready");
          clearInterval(poll);
        } else if (data.status === "reporting" && phase !== "reporting") {
          setPhase("reporting");
        }
      } catch {
        /* ignore */
      }
    }, 5000);
    return () => clearInterval(poll);
  }, [phase, testId, isDemo, addLog]);

  useEffect(() => {
    if (!isDemo) return;
    const demoAgents = isEbayDemo ? [...EBAY_AGENTS] : [...DEMO_AGENTS];
    const demoReport = isEbayDemo ? EBAY_REPORT : DEMO_REPORT;
    const agentMap = new Map<string, AgentData>();
    for (const a of demoAgents) {
      agentMap.set(a.id, a as AgentData);
    }
    setAgents(agentMap);
    setCrawlData(isEbayDemo ? EBAY_CRAWL_DATA : DEMO_CRAWL_DATA);
    setReport(demoReport as unknown as Report);
    setLogs([...(isEbayDemo ? EBAY_LOGS : DEMO_LOGS)]);
    setDoneCount(demoAgents.length);
    setIssueCount(
      demoAgents.reduce((sum: number, a: { issuesFound?: number }) => sum + (a.issuesFound ?? 0), 0),
    );
    setElapsed(isEbayDemo ? 85 : 51);
    setPhase("done");
  }, [isDemo, isEbayDemo]);

  const handleMessage = useCallback(
    (msg: Record<string, unknown>) => {
      const p = msg.phase as string;
      const status = msg.status as string;

      if (p === "crawling" && status === "started") {
        setPhase("crawling");
        addLog("info", `scanning ${testUrl}`);
      } else if (p === "crawling" && status === "complete") {
        setCrawlData((msg.data as CrawlData) || (msg as unknown as CrawlData));
        const data = (msg.data as CrawlData) || {};
        addLog("success", `mapped ${data.links_count || 0} links`);
      } else if (p === "crawling" && (msg.type as string) === "screenshot") {
        setLiveScreenshot(msg.screenshot_b64 as string);
      } else if (p === "swarming" && status === "started") {
        setPhase("swarming");
        const count = (msg.agent_count as number) || 12;
        setExpectedAgentCount(count);
        const personas = msg.personas as Array<Record<string, unknown>> | undefined;
        if (personas?.length) {
          const map = new Map<string, AgentData>();
          for (const persona of personas) {
            map.set(persona.id as string, {
              id: persona.id as string,
              name: persona.name as string,
              age: persona.age as number | null,
              category: persona.category as string,
              description: persona.description as string,
              status: "waiting",
              steps: [],
              findings: [],
            });
          }
          setAgents(map);
        }
        addLog("info", `deploying ${count} agents`);
      } else if (p === "swarming" && status === "running") {
        const agentId = msg.agent_id as string;
        setAgents((prev) => {
          const next = new Map(prev);
          const existing = next.get(agentId);
          if (existing) {
            next.set(agentId, { ...existing, status: "running" });
          } else {
            next.set(agentId, {
              id: agentId,
              name: (msg.persona_name as string) || agentId,
              age: msg.persona_age as number | null,
              category: (msg.persona_category as string) || "unknown",
              description: (msg.persona_description as string) || "",
              status: "running",
              steps: [],
              findings: [],
            });
          }
          return next;
        });
      } else if (p === "swarming" && status === "complete") {
        const agentId = msg.agent_id as string;
        const outcome = (msg.outcome as string) || "completed";
        const issues = (msg.issues_found as number) || 0;
        setAgents((prev) => {
          const next = new Map(prev);
          const existing = next.get(agentId);
          if (existing) {
            next.set(agentId, {
              ...existing,
              status: mapAgentOutcome(outcome),
              outcome,
              currentAction: null,
              taskCompleted: msg.task_completed as boolean,
              timeMs: (msg.total_time_ms as number) || 0,
              issuesFound: issues,
              steps: (msg.steps as StepData[]) || [],
              findings: (msg.findings as Finding[]) || [],
            });
          }
          return next;
        });
        setDoneCount((c) => c + 1);
        setIssueCount((c) => c + issues);
      } else if (p === "swarming" && (msg.type as string) === "screenshot") {
        const agentId = msg.agent_id as string | undefined;
        const b64 = msg.screenshot_b64 as string;
        if (agentId) {
          setAgents((prev) => {
            const next = new Map(prev);
            const existing = next.get(agentId);
            if (existing) {
              next.set(agentId, { ...existing, latestScreenshot: b64 });
            }
            return next;
          });
        } else {
          setLiveScreenshot(b64);
        }
      } else if (p === "swarming" && (msg.type as string) === "step") {
        const agentId = msg.agent_id as string;
        const step = msg.step as StepData;
        if (!agentId || !step) return;
        setAgents((prev) => {
          const next = new Map(prev);
          const existing = next.get(agentId);
          if (!existing) return prev;
          const steps = [...existing.steps];
          const idx = steps.findIndex((s) => s.step === step.step);
          if (idx >= 0) {
            steps[idx] = step;
          } else {
            steps.push(step);
          }
          steps.sort((a, b) => a.step - b.step);
          const actionLabel = step.target
            ? `${step.action} → ${step.target}`
            : step.action;
          next.set(agentId, {
            ...existing,
            status: "running",
            steps,
            currentAction: actionLabel,
          });
          return next;
        });
      } else if (p === "swarming" && (msg.type as string) === "log") {
        addLog((msg.level as LogEntry["level"]) || "info", (msg.message as string) || "");
      } else if (p === "swarming" && (msg.type as string) === "annotated_screenshot") {
        const agentId = msg.agent_id as string | undefined;
        const b64 = msg.screenshot_b64 as string;
        if (agentId && b64) {
          setAgents((prev) => {
            const next = new Map(prev);
            const existing = next.get(agentId);
            if (existing) {
              next.set(agentId, { ...existing, latestScreenshot: b64 });
            }
            return next;
          });
        }
      } else if (p === "reporting" && status === "started") {
        setPhase("reporting");
      } else if (p === "reporting" && status === "complete") {
        setReport((msg.report as Report) || null);
        setPhase("done");
        addLog("success", "report ready");
      } else if (p === "error") {
        addLog("error", (msg.message as string) || "pipeline error");
      }
    },
    [addLog, testUrl],
  );

  useEffect(() => {
    if (isDemo) return;
    let attempt = 0;
    const maxRetries = 4;
    let ws: WebSocket | null = null;
    let cancelled = false;
    let retryTimeout: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      if (cancelled) return;
      attempt++;
      ws = new WebSocket(`${WS_URL}/ws/${testId}`);
      ws.onmessage = (event) => {
        try {
          handleMessage(JSON.parse(event.data));
        } catch {
          /* ignore */
        }
      };
      ws.onclose = (e) => {
        if (cancelled || e.code === 1000 || attempt >= maxRetries) return;
        const delay = Math.min(1000 * 2 ** (attempt - 1), 5000);
        addLog("info", "reconnecting…");
        retryTimeout = setTimeout(connect, delay);
      };
    }

    connect();
    return () => {
      cancelled = true;
      if (retryTimeout) clearTimeout(retryTimeout);
      ws?.close();
    };
  }, [testId, isDemo, handleMessage, addLog]);

  return {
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
  };
}

export function resolveTestUrl(testId: string, searchUrl: string | null): string {
  if (testId === "ebay") return EBAY_URL;
  if (testId === "demo") return DEMO_URL;
  return searchUrl || "";
}
