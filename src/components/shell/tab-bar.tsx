"use client";

import Link from "next/link";
import { useNav } from "./use-nav";

/** Нижняя панель вкладок на телефоне. */
export function TabBar() {
  const items = useNav();
  return (
    <nav
      aria-label="Основная навигация"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
        {items.map(({ href, label, active, icon: Icon }) => (
          <li key={label} className="flex">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                active ? "text-accent" : "text-ink-2"
              }`}
            >
              <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
