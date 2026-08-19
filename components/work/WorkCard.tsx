import Image from "next/image";
import { HelixDiagram } from "./HelixDiagram";
import type { WorkItem } from "@/content/work";

function Media({ media }: { media: WorkItem["media"] }) {
  if (media.kind === "diagram") return <HelixDiagram />;

  if (media.kind === "images") {
    return (
      <div className="flex flex-col gap-5">
        {media.items.map((image) => (
          <figure key={image.src}>
            {/* A plain link to the file: full size is one click, and it still
                works with JavaScript off. The alt text names the link. */}
            <a
              href={image.src}
              target="_blank"
              rel="noopener noreferrer"
              className="block border border-rule transition-colors hover:border-rule-strong"
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1024px) 40rem, 100vw"
                unoptimized={image.unoptimized}
                className="h-auto w-full"
              />
            </a>
            {image.caption ? (
              <figcaption className="mt-2 font-mono text-[0.6875rem] leading-relaxed text-ink-3">
                {image.caption}
                <span aria-hidden="true"> · full size ↗</span>
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    );
  }

  return null;
}

export function WorkCard({ item }: { item: WorkItem }) {
  const hasMedia = item.media.kind !== "none";

  return (
    <article data-animate className="border-t border-rule pt-6 first:border-t-0 first:pt-0">
      {/* Without a visual, the text takes a comfortable measure rather than
          sitting in a half-width column next to dead space. */}
      <div
        className={
          hasMedia
            ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10"
            : "grid gap-6"
        }
      >
        <div className={hasMedia ? "min-w-0" : "min-w-0 max-w-3xl"}>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3
              data-split
              className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            >
              {item.title}
            </h3>
            {item.org ? (
              <span className="font-mono text-xs text-ink-3">{item.org}</span>
            ) : null}
          </div>
          <p
            data-scramble
            className="mt-1 font-mono text-[0.6875rem] tracking-[0.08em] text-ink-3 uppercase"
          >
            {item.kind}
          </p>

          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink">{item.problem}</p>
          <p className="mt-3 leading-relaxed text-ink-2">{item.built}</p>

          <ul className="mt-5 flex flex-wrap gap-x-2 gap-y-1.5">
            {item.stack.map((tech) => (
              <li
                key={tech}
                className="border border-rule px-2 py-1 font-mono text-[0.6875rem] text-ink-2"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-rule pt-4">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-[0.6875rem] tracking-[0.1em] text-ink-3 uppercase">
                outcome
              </span>
              {item.metric ? (
                <span className="font-mono text-sm text-ink">
                  {item.metric.value}{" "}
                  <span className="text-ink-3">{item.metric.label}</span>
                </span>
              ) : null}
            </p>
            <p className="mt-1.5 leading-relaxed text-ink-2">{item.outcome}</p>
          </div>

          {item.links.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {item.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-ink underline decoration-rule-strong decoration-1 underline-offset-4 transition-colors hover:decoration-signal"
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {hasMedia ? (
          <div className="min-w-0">
            <Media media={item.media} />
          </div>
        ) : null}
      </div>
    </article>
  );
}
