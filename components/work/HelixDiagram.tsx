const agents = ["Analyst", "Risk Manager", "Creative Studio"];
const signOff = ["L1 Operator", "L2 Risk", "L3 Brand owner", "L4 Account owner"];

function Node({ label, meta }: { label: string; meta?: string }) {
  return (
    <div className="border border-rule-strong bg-paper px-3 py-2 text-center">
      <span className="block font-mono text-[0.6875rem] text-ink">{label}</span>
      {meta ? <span className="mt-0.5 block font-mono text-[0.625rem] text-ink-3">{meta}</span> : null}
    </div>
  );
}

function Down() {
  return (
    <div aria-hidden="true" className="flex justify-center py-1.5 font-mono text-xs text-rule-strong">
      ↓
    </div>
  );
}

/**
 * Abstract by request — Helix UI captures aren't public yet. This shows the
 * architecture instead, which is the part worth showing anyway: where a run
 * comes from and what stands between agent output and a live listing.
 */
export function HelixDiagram() {
  return (
    <figure className="border border-rule bg-surface p-4 sm:p-5">
      <div className="mx-auto max-w-md">
        <Node label="Seller account" meta="SP-API · Ads OAuth" />
        <Down />
        <Node label="Run queue" meta="long jobs · partial failure" />
        <Down />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {agents.map((agent) => (
            <Node key={agent} label={agent} />
          ))}
        </div>
        <Down />
        <div className="border border-signal/30 bg-signal/[0.05] p-2.5">
          <p className="mb-2 text-center font-mono text-[0.625rem] tracking-[0.1em] text-ink-2 uppercase">
            role-config sign-off layer
          </p>
          <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {signOff.map((level) => (
              <li
                key={level}
                className="border border-rule-strong bg-paper px-2 py-1.5 text-center font-mono text-[0.625rem] text-ink"
              >
                {level}
              </li>
            ))}
          </ol>
        </div>
        <Down />
        <Node label="Published to Amazon" meta="only after the chain clears" />
      </div>
      <figcaption className="mt-4 font-mono text-[0.6875rem] leading-relaxed text-ink-3">
        Architecture diagram, not a UI capture — Helix screens aren&rsquo;t public. Every agent
        surface routes through the same configurable sign-off layer.
      </figcaption>
    </figure>
  );
}
