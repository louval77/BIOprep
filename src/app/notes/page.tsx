import type { Metadata } from "next";
import Link from "next/link";
import { NotesSearch } from "@/components/notes/notes-search";
import { TopicProgress } from "@/components/notes/topic-progress";
import { topicRangeById } from "@/content/questions";
import { getQuestionMeta } from "@/content/questions/meta";
import { topics } from "@/content/topics";
import { countLabel, QUESTION_FORMS, TOPIC_FORMS } from "@/lib/plural";

export const metadata: Metadata = { title: "Конспекты" };

export default function NotesIndexPage() {
  const meta = getQuestionMeta();
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-10 sm:px-6 md:pt-14">
      <div className="max-w-3xl">
        <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          Конспекты
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-2">
          {countLabel(topics.length, TOPIC_FORMS)} в порядке школьного курса. В каждой теме: определения, таблицы для
          сравнения, схемы, факты, которые часто спрашивают, и типичные ошибки.
        </p>
        <div className="mt-6">
          <NotesSearch />
        </div>
      </div>

      <ol className="mt-10 grid gap-3 md:grid-cols-2">
        {topics.map((topic, i) => {
          const range = topicRangeById.get(topic.id)!;
          return (
            <li key={topic.id}>
              <article className="relative flex h-full flex-col rounded-card border border-line bg-surface p-5 transition-colors hover:border-line-strong">
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold tabular-nums text-accent">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold leading-snug text-ink">
                      <Link href={`/notes/${topic.id}`} className="after:absolute after:inset-0 hover:text-accent">
                        {topic.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{topic.description}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pl-12">
                  <span className="text-sm tabular-nums text-ink-3">
                    {countLabel(range.count, QUESTION_FORMS)}, № {range.first}–{range.last}
                  </span>
                  <div className="relative z-10 min-w-36">
                    <TopicProgress topic={topic.id} meta={meta} variant="bar" />
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
