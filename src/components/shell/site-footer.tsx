import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 max-w-[1240px] px-4 pb-10 text-sm text-ink-2 sm:px-6">
      <div className="flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p>Прогресс сохраняется только в этом браузере.</p>
        <p className="flex gap-4">
          <Link href="/about" className="underline-offset-4 hover:text-ink hover:underline">
            О материалах и проверке ответов
          </Link>
          <Link href="/progress#data" className="underline-offset-4 hover:text-ink hover:underline">
            Перенос прогресса
          </Link>
        </p>
      </div>
    </footer>
  );
}
