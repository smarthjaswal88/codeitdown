/**
 * Case studies. Three, no more — each one has to earn its scroll.
 *
 * `media` is the swap point for Helix visuals. Today it is the abstract
 * architecture diagram (NDA-safe). When captures clear internally, change the
 * entry to { kind: "image", ... } and drop the file in /public/work — no
 * component edits needed.
 */
export type WorkImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Mono line under the image saying what the visitor is looking at. */
  caption?: string;
  /** Animated GIF/WebP: skip the optimiser or it renders as one still frame. */
  unoptimized?: boolean;
};

export type WorkMedia =
  | { kind: "diagram"; diagram: "helix-agent-run" }
  | { kind: "images"; items: readonly WorkImage[] }
  | { kind: "none" };

export type WorkLink = { label: string; href: string };

export type WorkItem = {
  slug: string;
  title: string;
  org: string;
  kind: string;
  /** One line. What was actually hard. */
  problem: string;
  /** What I built, in my own scope. */
  built: string;
  stack: readonly string[];
  outcome: string;
  /**
   * Headline figure. Null renders nothing at all — an unverified number is
   * worse than no number. Helix: waiting on the confirmed agent-runs/week
   * figure, then set { value: "…", label: "agent runs / week" }.
   */
  metric: { value: string; label: string } | null;
  links: readonly WorkLink[];
  media: WorkMedia;
};

export const work: readonly WorkItem[] = [
  {
    slug: "helix",
    title: "Helix",
    org: "Xneeti",
    kind: "AI operations platform",
    problem:
      "Agents that act on a seller's real revenue can't ship their output straight to the customer — but a review queue that slows every job to human speed defeats the point.",
    built:
      "I own front-end delivery: the agent run surfaces for Analyst, Risk Manager and Creative Studio, SSE streaming that holds up across jobs measured in minutes, and a reusable role-config layer that routes AI-generated copy and images through four levels of sign-off. Also the Amazon SP-API and Ads OAuth integration, and the state architecture underneath — Zustand for client state, TanStack Query for server state.",
    stack: ["Next.js", "TypeScript", "Zustand", "TanStack Query", "Tailwind", "SSE"],
    outcome:
      "Agent surfaces ship against one shared sign-off layer instead of each growing its own review screen. A new agent arrives as a role config.",
    metric: null,
    links: [],
    media: { kind: "diagram", diagram: "helix-agent-run" },
  },
  {
    slug: "lead-forge",
    title: "Lead Forge",
    org: "",
    kind: "AI lead enrichment platform",
    problem:
      "Enrichment runs bill per record, so an unbounded pipeline turns a prospecting list into an open invoice.",
    built:
      "A NestJS and BullMQ pipeline on Redis that scrapes, enriches and scores Amazon seller data, with deduplication, stop conditions and per-job API cost tracking. Next.js dashboard streaming job progress over SSE. Structured leads land in PostgreSQL as JSONB; raw payloads stay in MongoDB Atlas.",
    stack: ["Next.js", "NestJS", "PostgreSQL", "MongoDB", "Redis", "BullMQ", "OpenAI"],
    outcome:
      "Dedup and stop conditions keep spend bounded, and every job reports its own API cost — so the bill is legible before a run, not after.",
    metric: { value: "290,617", label: "US leads" },
    links: [],
    media: {
      kind: "images",
      items: [
        {
          src: "/work/leadforge-dashboard.webp",
          alt: "Lead Forge dashboard: 290,617 total US leads, 121,804 added in the last seven days, 105,317 websites found and six active jobs, above a table of 575 scrape jobs listing category, depth, status, sellers found, new sellers, US sellers, start time and duration for each.",
          width: 1800,
          height: 951,
          caption: "Job list — every queued, running and completed scrape, with per-job counts and duration",
        },
        {
          src: "/work/leadforge-job-detail.webp",
          alt: "A completed Lead Forge job: a six-stage pipeline reading Discover, Dedupe, Enrich, US Filter, Website Lookup and Done, with 4,715 products scanned, 307 new sellers, 40 US sellers and 19 websites found at a 48 percent match rate, followed by a timestamped activity log and a per-node breakdown table.",
          width: 1500,
          height: 1346,
          caption: "One job opened up — stage-by-stage progress, activity log, and the per-node breakdown behind the totals",
        },
      ],
    },
  },
  {
    slug: "notification-routing-agent",
    title: "Notification-routing agent",
    org: "HackerRank Orchestrate",
    kind: "24-hour hackathon build",
    problem:
      "Triage needs to know who is messaging and what came before — signal a message body alone doesn't carry.",
    built:
      "An agent that sorts WhatsApp messages into notify, digest or mute, reading chat screenshots as multimodal input alongside CSV context for sender priority and history. Most of the work was in prompt structure, tuned specifically to cut false-notify cases.",
    stack: ["TypeScript", "Node", "multimodal LLM prompting"],
    outcome: "Placed 17th of 1,983 entries — verified by HackerRank.",
    metric: { value: "#17", label: "of 1,983 entries" },
    links: [],
    media: {
      kind: "images",
      items: [
        {
          src: "/work/hackerrank-orchestrate.webp",
          alt: "HackerRank Orchestrate certificate of achievement awarded to Smarth Jaswal for the August 2026 edition, showing a final rank of #17 of 1,983.",
          width: 960,
          height: 683,
          caption: "Verified by HackerRank · August 2026 edition",
        },
      ],
    },
  },
] as const;
