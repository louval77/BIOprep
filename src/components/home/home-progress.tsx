"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Suspense, use, useMemo } from "react";
import { browser } from "react-dom";
import { buttonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { TopicId } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { formatPercent, statusOf, tally, type QuestionMeta } from "@/lib/stats";

export interface PlateRow {
  id: TopicId;
  title: string;
  short: string;
  first: number;
  last: number;
}

interface Props {
  meta: QuestionMeta[];
  rows: PlateRow[];
}

export function HomeProgress(props: Props) {
  return (
    <Suspense fallback={<HomeProgressSkeleton />}>
      <HomeProgressInner {...props} />
    </Suspense>
  );
}

function HomeProgressSkeleton() {
  return (
    <div className="mt-6" aria-hidden>
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="mt-10 h-96 w-full rounded-card" />
    </div>
  );
}

function HomeProgressInner({ meta, rows }: Props) {
  use(browser("Прогресс хранится в localStorage этого браузера."));
  const progress = useProgress();
  const total = useMemo(() => tally(meta, progress.answers), [meta, progress.answers]);
  const lastNumber = progress.last.qid
    ? meta.find((q) => q.id === progress.last.qid)?.number
    : undefined;
  const lastTopic = lastNumber
    ? rows.find((r) => lastNumber >= r.first && lastNumber <= r.last)
    : undefined;
  const continueHref = lastNumber
    ? `/practice?${progress.last.filters ? `${progress.last.filters}&` : ""}q=${lastNumber}`
    : "/practice";

  return (
    <>
      <section
        aria-label="Продолжить обучение"
        className="mt-6 flex flex-col gap-5 rounded-card border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        {total.answered > 0 ? (
          <>
            <div>
              <p className="text-ink">
                {lastNumber && lastTopic ? (
                  <>
                    Вы остановились на вопросе <strong className="font-semibold">{lastNumber}</strong>{" "}
                    ({lastTopic.short}).
                  </>
                ) : (
                  "Продолжите с того места, где остановились."
                )}
              </p>
              <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-2">
                <div className="flex gap-1.5">
                  <dt>Отвечено</dt>
                  <dd className="font-medium text-ink tabular-nums">
                    {total.answered} из {total.total}
                  </dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Точность</dt>
                  <dd className="font-medium text-ink tabular-nums">{formatPercent(total.accuracy)}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Ошибок сейчас</dt>
                  <dd className="font-medium text-ink tabular-nums">{total.incorrect}</dd>
                </div>
              </dl>
            </div>
            <div className="flex flex-wrap gap-2">
              {total.incorrect > 0 ? (
                <Link href="/practice?st=incorrect" className={buttonClass("secondary")}>
                  Повторить ошибки
                </Link>
              ) : null}
              <Link href={continueHref} className={buttonClass("primary")}>
                Продолжить
                <ArrowRightIcon size={18} aria-hidden />
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="max-w-xl text-ink-2">
              Прогресса пока нет. Начните с конспекта первой темы или сразу с вопросов: ответы
              сохранятся в этом браузере.
            </p>
            <Link href="/practice" className={buttonClass("primary")}>
              Начать с вопроса 1
              <ArrowRightIcon size={18} aria-hidden />
            </Link>
          </>
        )}
      </section>

      <PlateMap meta={meta} rows={rows} answers={progress.answers} />
    </>
  );
}

function PlateMap({
  meta,
  rows,
  answers,
}: Props & { answers: ReturnType<typeof useProgress>["answers"] }) {
  return (
    <section aria-labelledby="plate-title" className="mt-14">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="plate-title" className="text-xl font-semibold tracking-[-0.01em] text-ink">
            Карта вопросов
          </h2>
          <p className="mt-1 text-ink-2">
            Каждая точка соответствует вопросу. Нажмите на тему, чтобы решать её вопросы.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2" aria-label="Обозначения">
          <li className="flex items-center gap-1.5">
            <Dot status="correct" /> верно
          </li>
          <li className="flex items-center gap-1.5">
            <Dot status="incorrect" /> ошибка
          </li>
          <li className="flex items-center gap-1.5">
            <Dot status="unanswered" /> без ответа
          </li>
        </ul>
      </div>

      <ol className="mt-6 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {rows.map((row, i) => {
          const list = meta.filter((q) => q.topic === row.id);
          const t = tally(list, answers);
          return (
            <li key={row.id}>
              <Link
                href={`/practice?topic=${row.id}`}
                className="grid grid-cols-[1.75rem_1fr] gap-x-3 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:grid-cols-[1.75rem_minmax(12rem,16rem)_1fr_auto] sm:items-center sm:px-5"
              >
                <span aria-hidden className="text-sm tabular-nums text-ink-3">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{row.short}</span>
                  <span className="block text-sm tabular-nums text-ink-3">
                    № {row.first}–{row.last}
                  </span>
                </span>
                <span aria-hidden className="col-start-2 flex flex-wrap gap-[3px] sm:col-start-3">
                  {list.map((q) => (
                    <Dot key={q.id} status={statusOf(answers, q.id)} />
                  ))}
                </span>
                <span className="col-start-2 text-sm tabular-nums text-ink-2 sm:col-start-4 sm:text-right">
                  <span aria-hidden>
                    {t.answered}/{t.total}
                  </span>
                  <span className="sr-only">
                    , отвечено {t.answered} из {t.total}
                    {t.incorrect > 0 ? `, ошибок ${t.incorrect}` : ""}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Dot({ status }: { status: "correct" | "incorrect" | "unanswered" }) {
  const cls =
    status === "correct"
      ? "bg-ok-strong"
      : status === "incorrect"
        ? "border-[2.5px] border-bad bg-transparent"
        : "border border-line-strong bg-transparent";
  return <span aria-hidden className={`inline-block size-[9px] shrink-0 rounded-full ${cls}`} />;
}
