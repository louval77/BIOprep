import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-[-0.02em] text-ink">Страница не найдена</h1>
      <p className="mt-3 max-w-xl text-lg text-ink-2">
        Возможно, ссылка устарела. Откройте список тем или продолжите практику.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/notes" className={buttonClass("secondary")}>
          Конспекты
        </Link>
        <Link href="/practice" className={buttonClass("primary")}>
          Практика
        </Link>
      </div>
    </div>
  );
}
