import type { Metadata } from "next";
import Link from "next/link";
import { AgentDemo } from "@/components/demo/AgentDemo";
import { Footer } from "@/components/shared/Footer";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Agent run demo",
  description:
    "A working agent-run surface: launch a job, watch it stream over SSE, inspect the tool calls, and sign the output off — including the failure and retry path.",
};

const notes = [
  {
    label: "transport",
    body: "A Next.js route handler streams text/event-stream with real per-chunk delays. The client reads it with fetch and a hand-rolled frame parser, so a run can be POSTed, carry a prompt, and be aborted mid-flight.",
  },
  {
    label: "content",
    body: "Three recorded runs live as JSON in the repo. A public page that calls a paid model on every visit is an open invoice and an abuse target, so live mode sits behind a server-side env var and is off by default — the key never reaches the client.",
  },
  {
    label: "failure",
    body: "One run is rejected by a simulated SP-API quota wall before any write lands. The error carries a code, a retry-after and whether it is retryable; the retry backs off, reduces batch size, and recovers. The first attempt stays on screen.",
  },
  {
    label: "sign-off",
    body: "The terminal state is a review panel, not a success toast. Approve, request changes with a note, or reject — and the panel says plainly that in production the decision routes to a human approval chain before anything publishes.",
  },
];

export default function AgentDemoPage() {
  return (
    <>
      <main id="main">
        <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-24">
          <Link
            href="/"
            className="font-mono text-xs text-ink-3 underline decoration-rule-strong decoration-1 underline-offset-4 transition-colors hover:text-ink"
          >
            ← {profile.name}
          </Link>

          <h1 className="mt-6 max-w-[26ch] font-display text-[clamp(2rem,5.5vw,3.25rem)] leading-[1.02] font-bold tracking-[-0.03em] text-ink">
            An agent run, end to end.
          </h1>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">
            Launch a job, watch it stream, open the tool calls, and sign the output off. One of the
            three prompts fails on purpose.
          </p>

          <div className="mt-10">
            <AgentDemo />
          </div>

          <section aria-labelledby="notes-heading" className="mt-14">
            <h2
              id="notes-heading"
              className="font-mono text-xs tracking-[0.14em] text-ink-3 uppercase"
            >
              How it works
            </h2>
            <dl className="mt-4 grid gap-x-10 gap-y-6 border-t border-rule pt-6 sm:grid-cols-2">
              {notes.map((note) => (
                <div key={note.label}>
                  <dt className="font-mono text-[0.6875rem] tracking-[0.1em] text-ink-3 uppercase">
                    {note.label}
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-ink-2">{note.body}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
