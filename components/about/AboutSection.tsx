import { Reveal } from "@/components/shared/Reveal";
import { Section } from "@/components/shared/Section";
import { profile } from "@/content/profile";

export function AboutSection() {
  return (
    <Section id="about" label="About" heading="Short version.">
      <Reveal className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <div data-animate className="flex flex-col gap-4">
          {profile.about.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-[1.0625rem] leading-relaxed text-ink-2">
              {paragraph}
            </p>
          ))}
        </div>

        <div data-animate>
          <h3 className="font-mono text-[0.6875rem] tracking-[0.1em] text-ink-3 uppercase">
            Education
          </h3>
          <ul className="mt-3 flex flex-col gap-4 border-t border-rule pt-4">
            {profile.education.map((entry) => (
              <li key={entry.credential}>
                <p className="text-[0.9375rem] leading-snug text-ink">{entry.credential}</p>
                <p className="mt-1 font-mono text-xs text-ink-3">
                  {entry.institution} · {entry.period}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
