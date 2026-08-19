import { WorkCard } from "./WorkCard";
import { Reveal } from "@/components/shared/Reveal";
import { Section } from "@/components/shared/Section";
import { work } from "@/content/work";

export function WorkSection() {
  return (
    <Section
      id="work"
      label="Work"
      meta={`${work.length} case studies`}
      heading="Three things I built, and what was actually hard about each."
    >
      <Reveal className="flex flex-col gap-10 sm:gap-14">
        {work.map((item) => (
          <WorkCard key={item.slug} item={item} />
        ))}
      </Reveal>
    </Section>
  );
}
