/** Wire types shared by the SSE route handler and the streaming client. */

export type StepStatus = "pending" | "active" | "done" | "error";
export type ToolStatus = "running" | "ok" | "warn" | "error";
export type RunMode = "recorded" | "live";
export type RunPhase = "main" | "retry";

export type StepDef = { id: string; label: string };

export type StepState = StepDef & {
  status: StepStatus;
  note?: string;
  /** ms from run start to the moment the step finished — a real elapsed timer. */
  elapsedMs?: number;
};

export type ToolCall = {
  id: string;
  name: string;
  status: ToolStatus;
  args?: unknown;
  result?: unknown;
  durationMs?: number;
};

export type RunError = {
  code: string;
  message: string;
  retryable: boolean;
  retryAfterMs?: number;
  step?: string;
};

export type Artifact = { title: string; kind: string; routesTo: string };

export type StreamEvent =
  | {
      type: "meta";
      runId: string;
      title: string;
      agent: string;
      prompt: string;
      steps: StepDef[];
      mode: RunMode;
      phase: RunPhase;
    }
  | { type: "step"; step: string; status: StepStatus; note?: string }
  | { type: "tool"; tool: Partial<ToolCall> & { id: string } }
  | { type: "token"; text: string }
  | { type: "error"; error: RunError }
  | { type: "done"; step?: string; artifact?: Artifact };

export type ReviewDecision = "approved" | "changes-requested" | "rejected";
