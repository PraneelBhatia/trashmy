export type Phase = "connecting" | "crawling" | "swarming" | "reporting" | "done";

export interface StepData {
  step: number;
  action: string;
  target: string;
  result: string;
  executed?: boolean;
}

export interface Finding {
  type: string;
  category: string;
  title: string;
  detail: string;
}

export interface AgentData {
  id: string;
  name: string;
  age: number | null;
  category: string;
  description: string;
  status: "waiting" | "running" | "complete" | "blocked" | "stuck" | "struggled";
  outcome?: string;
  taskCompleted?: boolean;
  timeMs?: number;
  issuesFound?: number;
  steps: StepData[];
  findings: Finding[];
  latestScreenshot?: string | null;
  currentAction?: string | null;
}

export interface LogEntry {
  time: string;
  level: "info" | "success" | "warning" | "error";
  message: string;
}

export function mapAgentOutcome(outcome: string): AgentData["status"] {
  switch (outcome) {
    case "completed":
      return "complete";
    case "blocked":
      return "blocked";
    case "struggled":
      return "struggled";
    case "stuck":
      return "stuck";
    default:
      return "struggled";
  }
}

export function agentStatusLabel(agent: Pick<AgentData, "status" | "outcome">): string {
  if (agent.status === "running") return "Running";
  if (agent.status === "waiting") return "Waiting";
  if (agent.outcome === "completed" || agent.status === "complete") return "Done";
  if (agent.outcome === "blocked" || agent.status === "blocked") return "Blocked";
  if (agent.outcome === "struggled" || agent.status === "struggled") return "Struggled";
  if (agent.outcome === "stuck" || agent.status === "stuck") return "Stuck";
  return "Done";
}

export interface CrawlData {
  page_title?: string;
  links_count?: number;
  forms_count?: number;
  buttons_count?: number;
  images_missing_alt?: number;
  accessibility_violations_count?: number;
  load_time_ms?: number;
}

export interface CategoryScore {
  score: number;
  reasoning?: string;
}

export interface TopIssue {
  rank: number;
  title: string;
  severity: string;
  category: string;
  description: string;
  fix?: string;
}

export interface Report {
  score?: { overall: number; reasoning?: string; letter_grade?: string };
  stats?: { total: number; completed: number; blocked: number; struggled: number };
  category_scores?: Record<string, CategoryScore>;
  narrative?: {
    executive_summary?: string;
    persona_verdicts?: Array<{
      persona_id?: string;
      persona_name: string;
      outcome: string;
      narrative?: string;
      category?: string;
      primary_barrier?: string | null;
    }>;
    top_issues?: TopIssue[];
    what_works?: Array<{ title: string; detail: string }>;
    what_doesnt_work?: Array<{ title: string; detail: string }>;
  };
  composite_scores?: { overall_score?: number; letter_grade?: string };
  quick_wins?: Array<{ action: string; details: string; difficulty: string }>;
  fix_prompt?: string;
  the_one_thing?: string;
  consolidated?: { executive_narrative?: string; grade_justification?: string };
  audit_mode?: string;
  cached?: boolean;
  cached_at?: string | number;
  created_at?: string | number;
}

export function reportScore(report: Report | null): number {
  if (!report) return 0;
  const s = report.score?.overall ?? report.composite_scores?.overall_score;
  return typeof s === "number" ? Math.round(s) : 0;
}

export function reportGrade(report: Report | null): string {
  if (!report) return "?";
  if (report.score?.letter_grade) return report.score.letter_grade;
  if (report.composite_scores?.letter_grade) return report.composite_scores.letter_grade;
  const s = reportScore(report);
  if (s >= 85) return "A";
  if (s >= 70) return "B";
  if (s >= 55) return "C";
  if (s >= 40) return "D";
  return "F";
}
