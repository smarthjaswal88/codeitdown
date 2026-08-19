import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-8 font-mono text-[0.6875rem] text-ink-3 sm:px-8">
        <span>
          {profile.name} · {profile.location}
        </span>
        <span className="flex items-center gap-4">
          <a href={`mailto:${profile.contact.email}`} className="transition-colors hover:text-ink">
            {profile.contact.email}
          </a>
          <a
            href={profile.contact.resume}
            target="_blank"
            rel="noopener"
            className="transition-colors hover:text-ink"
          >
            Resume ↗
          </a>
        </span>
      </div>
    </footer>
  );
}
