import { AgentDemo } from "./AgentDemo";
import { Section } from "@/components/shared/Section";

export function DemoSection() {
  return (
    <Section
      id="demo"
      label="Live surface"
      meta="SSE · 3 recorded runs"
      heading="An agent run, end to end: launch, stream, inspect, sign off."
      lede="Pick a prompt and press Run. One of them fails on purpose — the error and retry path are part of the interface, not an afterthought."
    >
      <AgentDemo />
      <noscript>
        <p className="mt-4 border border-rule bg-surface px-4 py-3 font-mono text-xs leading-relaxed text-ink-2">
          The demo needs JavaScript to stream. Everything else on this page reads without it — and
          there&rsquo;s a standalone write-up of the run surface at /agent-demo.
        </p>
      </noscript>
    </Section>
  );
}
