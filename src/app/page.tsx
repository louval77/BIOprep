import { ArrowRightIcon, BookOpenTextIcon, ExamIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { HomeProgress } from "@/components/home/home-progress";
import { getQuestionMeta } from "@/content/questions/meta";
import { topicRanges, totals } from "@/content/questions";
import { topics } from "@/content/topics";
import { countLabel, plural, QUESTION_FORMS, TOPIC_FORMS } from "@/lib/plural";

export default function HomePage() {
  const meta = getQuestionMeta();
  const rows = topics.map((t) => {
    const range = topicRanges.find((r) => r.topic === t.id)!;
    return { id: t.id, title: t.title, short: t.short, first: range.first, last: range.last };
  });

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-10 sm:px-6 md:pt-16">
      <section aria-labelledby="home-title" className="max-w-3xl">
        <h1
          id="home-title"
          className="text-[2.125rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-5xl"
        >
          Подготовка к экзамену по биологии
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">
          {countLabel(totals.questions, QUESTION_FORMS)} по {totals.topics}{" "}
          {plural(totals.topics, ["теме", "темам", "темам"])}: {totals.original} из ваших тестов и{" "}
          {totals.generated} {plural(totals.generated, ["дополнительный", "дополнительных", "дополнительных"])}. К каждому ответу есть объяснение и ссылка на
          конспект.
        </p>
      </section>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <EntryCard
          href="/notes"
          icon={<BookOpenTextIcon size={28} weight="duotone" aria-hidden />}
          title="Конспекты"
          text={`${countLabel(totals.topics, TOPIC_FORMS)}: определения, сравнительные таблицы, схемы, ключевые факты и частые ошибки.`}
          action="Открыть конспекты"
        />
        <EntryCard
          href="/practice"
          icon={<ExamIcon size={28} weight="duotone" aria-hidden />}
          title="Практика"
          text="Вопросы со сквозной нумерацией по темам. Ответ проверяется сразу, ошибки собираются для повторения."
          action="Решать вопросы"
        />
      </div>

      <HomeProgress meta={meta} rows={rows} />
    </div>
  );
}

function EntryCard({
  href,
  icon,
  title,
  text,
  action,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  action: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-card border border-line bg-surface p-6 shadow-soft transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-card sm:p-7"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-control bg-accent-soft text-accent">
        {icon}
      </span>
      <h2 className="mt-5 text-2xl font-semibold tracking-[-0.015em] text-ink">{title}</h2>
      <p className="mt-2 leading-relaxed text-ink-2">{text}</p>
      <span className="mt-6 inline-flex items-center gap-2 font-medium text-accent">
        {action}
        <ArrowRightIcon
          size={18}
          aria-hidden
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
