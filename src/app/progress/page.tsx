import type { Metadata } from "next";
import { ProgressView, type ProgressItem } from "@/components/progress/progress-view";
import { questions } from "@/content/questions";
import { plain } from "@/lib/inline";

export const metadata: Metadata = { title: "Прогресс и ошибки" };

/** Странице прогресса нужны только номер, тема и текст вопроса, без объяснений. */
const items: ProgressItem[] = questions.map(({ id, topic, number, source, q }) => ({
  id,
  topic,
  number,
  source,
  text: plain(q),
}));

export default function ProgressPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-10 sm:px-6 md:pt-14">
      <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
        Прогресс и ошибки
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-2">
        Сколько решено, где ошибки и какие темы стоит повторить.
      </p>
      <div className="mt-8">
        <ProgressView items={items} />
      </div>
    </div>
  );
}
