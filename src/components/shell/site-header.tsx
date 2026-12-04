import Link from "next/link";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="BIOprep, на главную" className="rounded-control">
          <Logo />
        </Link>
        <nav aria-label="Основная навигация" className="hidden md:block">
          <NavLinks />
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/about"
            className="hidden h-10 items-center rounded-control px-3 text-[0.9375rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:inline-flex"
          >
            О материалах
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
