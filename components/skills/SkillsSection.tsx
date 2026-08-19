import { Reveal } from "@/components/shared/Reveal";
import { Section } from "@/components/shared/Section";
import { skillGroups } from "@/content/skills";

export function SkillsSection() {
  return (
    <Section id="skills" label="Skills" heading="What I work with." tone="surface">
      <Reveal className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group) => (
          <div key={group.label} data-animate className="border-t border-rule pt-3">
            <h3 className="font-mono text-[0.6875rem] tracking-[0.1em] text-ink-3 uppercase">
              {group.label}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-1.5 gap-y-1 text-[0.9375rem] text-ink-2">
              {group.items.map((item, index) => (
                <li key={item}>
                  {item}
                  {index < group.items.length - 1 ? (
                    <span aria-hidden="true" className="ml-1.5 text-rule-strong">
                      ·
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
