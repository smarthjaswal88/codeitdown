import { Reveal } from "@/components/shared/Reveal";
import { Section } from "@/components/shared/Section";
import { profile } from "@/content/profile";

const { contact } = profile;

const rows = [
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Phone", value: contact.phone, href: `tel:${contact.phoneHref}` },
  { label: "LinkedIn", value: contact.linkedin.label, href: contact.linkedin.href, external: true },
  { label: "GitHub", value: contact.github.label, href: contact.github.href, external: true },
  { label: "Resume", value: "resume.pdf", href: contact.resume, external: true },
];

export function ContactSection() {
  return (
    <Section
      id="contact"
      label="Contact"
      heading="Hiring for a surface like the one above? Email me."
      lede="No form — a direct email gets a faster answer, and there's no backend here to maintain."
      tone="surface"
    >
      <Reveal>
        <ul data-animate className="flex flex-col border-t border-rule">
          {rows.map((row) => (
            <li key={row.label} className="border-b border-rule">
              <a
                href={row.href}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3.5 transition-colors hover:bg-paper"
              >
                <span className="w-24 shrink-0 font-mono text-[0.6875rem] tracking-[0.1em] text-ink-3 uppercase">
                  {row.label}
                </span>
                <span className="min-w-0 break-all text-[1.0625rem] text-ink underline decoration-rule-strong decoration-1 underline-offset-4 transition-colors group-hover:decoration-signal">
                  {row.value}
                </span>
                {row.external ? (
                  <span aria-hidden="true" className="font-mono text-xs text-ink-3">
                    ↗
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
