/**
 * The visitor-facing prompt list. Kept separate from the run JSON on purpose:
 * the client must never import those files or every recorded transcript ends up
 * in the browser bundle. Prompts are mirrored from the JSON `prompt` field —
 * the authoritative copy still arrives from the server in the `meta` event.
 */
export type RunPreset = {
  id: "success" | "toolcall" | "failure";
  label: string;
  agent: string;
  prompt: string;
  /** What this run is here to demonstrate. Shown to the visitor. */
  demonstrates: string;
};

export const runPresets: readonly RunPreset[] = [
  {
    id: "success",
    label: "Weekly ad-spend review",
    agent: "Analyst",
    prompt: "Summarise last week's ad spend across the connected seller accounts and flag anomalies.",
    demonstrates: "clean run · 3 tool calls",
  },
  {
    id: "toolcall",
    label: "Q4 listing titles",
    agent: "Creative Studio",
    prompt: "Rewrite the top 3 listing titles for the Q4 campaign and check them against policy.",
    demonstrates: "5 tool calls · one policy rejection",
  },
  {
    id: "failure",
    label: "Reprice slow movers",
    agent: "Risk Manager",
    prompt: "Reprice the slow-moving SKUs in the Outdoors account within the floor margin.",
    demonstrates: "fails mid-run · retry recovers",
  },
] as const;

export const defaultPresetId = "success" as const;
