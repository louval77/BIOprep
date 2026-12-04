import { ArrowLeftIcon, ArrowRightIcon, ExamIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteBody } from "@/components/notes/note-body";
import { NotesSearch } from "@/components/notes/notes-search";
import { TopicProgress } from "@/components/notes/topic-progress";
import { TopicSwitcher } from "@/components/notes/topic-switcher";
import { buttonClass } from "@/components/ui/button";
import { notesByTopic } from "@/content/notes";
import { topicRangeById } from "@/content/questions";
import { getQuestionMeta } from "@/content/questions/meta";
import { topicById, topics } from "@/content/topics";
import { TOPIC_IDS, type TopicId } from "@/content/types";
import { countLabel, QUESTION_FORMS } from "@/lib/plural";

interface Props {
  params: Promise<{ topic: string }>;
}

function isTopicId(value: string): value is TopicId {
  return (TOPIC_IDS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return TOPIC_IDS.map((topic) => ({ topic }));
}

/**
 * Страница целиком статическая. Для адреса с неизвестной темой Next.js
 * сначала дорендеривает страницу и только потом отвечает, поэтому notFound()
 * успевает выставить код 404 (иначе первый ответ ушёл бы со статусом 200).
 */
export const ensureStatic = "navigation";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params;
  if (!isTopicId(topic)) return { title: "Тема не найдена" };
  return { title: `${topicById.get(topic)!.title}: конспект` };
}

export default async function TopicNotesPage({ params }: Props) {
  const { topic: topicId } = await params;
  if (!isTopicId(topicId)) notFound();

  const topic = topicById.get(topicId)!;
  const notes = notesByTopic[topicId];
  const range = topicRangeById.get(topicId)!;
  const index = topics.findIndex((t) => t.id === topicId);
  const prev = topics[index - 1];
  const next = topics[index + 1];
  const meta = getQuestionMeta();

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12 lg:pt-10 xl:grid-cols-[15.5rem_minmax(0,1fr)_12.5rem]">
      <aside aria-label="Темы конспектов" className="hidden lg:block">
        <div className="sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col gap-4">
          <NotesSearch compact />
          <nav aria-label="Все темы" className="relative -mx-2 overflow-y-auto pb-6">
            <ol className="flex flex-col gap-0.5">
              {topics.map((t, i) => {
                const current = t.id === topicId;
                return (
                  <li key={t.id}>
                    <Link
                      href={`/notes/${t.id}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex gap-2.5 rounded-control px-2 py-1.5 text-[0.9375rem] leading-snug transition-colors ${
                        current
                          ? "bg-accent-soft font-medium text-accent"
                          : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <span aria-hidden className={`w-5 shrink-0 text-right tabular-nums ${current ? "" : "text-ink-3"}`}>
                        {i + 1}
                      </span>
                      <span>{t.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </aside>

      <article className="min-w-0">
        <nav aria-label="Навигация по разделу" className="mb-5 lg:hidden">
          <TopicSwitcher current={topicId} options={topics.map((t) => ({ id: t.id, title: t.title }))} />
        </nav>
        <p className="text-sm text-ink-3">
          <Link href="/notes" className="hover:text-ink">
            Конспекты
          </Link>
          <span aria-hidden> / </span>
          <span>Тема {index + 1}</span>
        </p>
        <h1 className="mt-2 text-[1.875rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.375rem]">
          {topic.title}
        </h1>
        <p className="mt-4 max-w-[68ch] text-lg leading-relaxed text-ink-2">{notes.intro}</p>

        <div className="mt-6 flex flex-col gap-4 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="font-medium text-ink">
              {countLabel(range.count, QUESTION_FORMS)} по теме, № {range.first}–{range.last}
            </p>
            <div className="mt-1">
              <TopicProgress topic={topicId} meta={meta} />
            </div>
          </div>
          <Link href={`/practice?topic=${topicId}`} className={buttonClass("primary")}>
            <ExamIcon size={18} aria-hidden />
            Практиковать тему
          </Link>
        </div>

        <nav aria-label="Разделы темы" className="mt-8 xl:hidden">
          <h2 className="text-sm font-medium text-ink-2">В этой теме</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {topic.subtopics.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex h-9 items-center rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface-2"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 flex flex-col gap-14">
          {notes.sections.map((section) => {
            const sub = topic.subtopics.find((s) => s.id === section.id);
            return (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-20">
                <h2
                  id={`${section.id}-title`}
                  className="border-b border-line pb-3 text-[1.5rem] font-semibold leading-snug tracking-[-0.015em] text-ink"
                >
                  {sub?.title ?? section.id}
                </h2>
                <div className="mt-5 max-w-[72ch]">
                  <NoteBody md={section.md} />
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-14 rounded-card border border-line bg-surface p-5 sm:flex sm:items-center sm:justify-between sm:p-6">
          <p className="text-ink">
            Проверьте себя: {countLabel(range.count, QUESTION_FORMS)} по теме «{topic.short}».
          </p>
          <Link href={`/practice?topic=${topicId}`} className={buttonClass("primary", "md", "mt-4 sm:mt-0")}>
            Практиковать тему
          </Link>
        </div>

        <nav aria-label="Соседние темы" className="mt-6 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/notes/${prev.id}`}
              className="flex flex-col rounded-card border border-line p-4 transition-colors hover:border-line-strong hover:bg-surface"
            >
              <span className="flex items-center gap-1.5 text-sm text-ink-3">
                <ArrowLeftIcon size={14} aria-hidden /> Предыдущая тема
              </span>
              <span className="mt-1 font-medium text-ink">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/notes/${next.id}`}
              className="flex flex-col rounded-card border border-line p-4 text-right transition-colors hover:border-line-strong hover:bg-surface"
            >
              <span className="flex items-center justify-end gap-1.5 text-sm text-ink-3">
                Следующая тема <ArrowRightIcon size={14} aria-hidden />
              </span>
              <span className="mt-1 font-medium text-ink">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>

      <aside aria-label="Разделы темы" className="hidden xl:block">
        <div className="sticky top-20">
          <h2 className="text-sm font-medium text-ink-2">На странице</h2>
          <ul className="mt-3 flex flex-col gap-0.5 border-l border-line">
            {topic.subtopics.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px block border-l border-transparent py-1.5 pl-3.5 text-sm leading-snug text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
