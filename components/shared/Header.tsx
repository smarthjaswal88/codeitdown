"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

const links = [
  { label: "Work", hash: "#work" },
  { label: "Demo", hash: "#demo" },
] as const;

/**
 * On the home page these stay bare hash links, so the delegated handler in
 * SmoothScroll can hand them to Lenis with the header offset applied — a
 * next/link would intercept the click first and skip the smooth scroll.
 * Anywhere else they are real route links and next/link owns the navigation.
 */
function NavLink({
  hash,
  className,
  children,
}: {
  hash: string;
  className: string;
  children: React.ReactNode;
}) {
  const onHome = usePathname() === "/";

  return onHome ? (
    <a href={hash} className={className}>
      {children}
    </a>
  ) : (
    <Link href={`/${hash}`} className={className}>
      {children}
    </Link>
  );
}

/**
 * Always visible — never hides on scroll. This is the visitor's exit hatch to
 * the resume and it has to be reachable from any scroll position. The only
 * scroll-driven change is the hairline that separates it from content.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "border-b border-rule bg-paper/88 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:h-16 sm:px-8"
      >
        <NavLink
          hash="#top"
          className="font-display text-[0.9375rem] font-bold tracking-tight text-ink"
        >
          {profile.name}
        </NavLink>

        <ul className="flex items-center gap-1 font-mono text-xs sm:gap-2 sm:text-[0.8125rem]">
          {links.map((link) => (
            <li key={link.hash}>
              <NavLink
                hash={link.hash}
                className="block px-2 py-2 text-ink-2 transition-colors hover:text-ink"
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          <li aria-hidden="true" className="text-rule-strong">
            ·
          </li>
          <li>
            {/* A static file, not a route — next/link would be wrong here. */}
            <a
              href={profile.contact.resume}
              target="_blank"
              rel="noopener"
              className="block px-2 py-2 text-ink underline decoration-rule-strong decoration-1 underline-offset-4 transition-colors hover:decoration-signal"
            >
              Resume
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
