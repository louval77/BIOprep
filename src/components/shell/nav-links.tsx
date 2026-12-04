"use client";

import Link from "next/link";
import { useNav } from "./use-nav";

export function NavLinks() {
  const items = useNav();
  return (
    <ul className="flex items-center gap-1">
      {items.map(({ href, label, active, icon: Icon }) => (
        <li key={label}>
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex h-10 items-center gap-2 rounded-control px-3 text-[0.9375rem] font-medium transition-colors ${
              active ? "text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
            }`}
          >
            <Icon size={18} weight={active ? "fill" : "regular"} aria-hidden className={active ? "text-accent" : undefined} />
            {label}
            {active ? (
              <span aria-hidden className="absolute inset-x-3 -bottom-[9px] h-0.5 rounded-full bg-accent" />
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
