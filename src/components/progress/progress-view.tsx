"use client";

import {
  ArrowRightIcon,
  DownloadSimpleIcon,
  TrashIcon,
  TrendDownIcon,
  TrendUpIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { Suspense, use, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { browser } from "react-dom";
import { buttonClass } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { topicById } from "@/content/topics";
import { TOPIC_IDS, type TopicId } from "@/content/types";
import {
  exportProgress,
  importProgress,
  resetAll,
  resetQuestions,
  useProgress,
} from "@/lib/progress";
import {
  formatPercent,
  MIN_ANSWERS_FOR_RANKING,
  rankTopics,
  tally,
  tallyByTopic,
  type QuestionMeta,
  type TopicTally,
} from "@/lib/stats";
import { ANSWER_FORMS, countLabel, plural, QUESTION_FORMS } from "@/lib/plural";

/**
 * Вопрос в том виде, который нужен странице прогресса: номер, тема и текст без разметки.
 * Список готовит сервер, поэтому весь банк вопросов с объяснениями сюда не загружается.
 */
export interface ProgressItem extends QuestionMeta {
  text: string;
}

export function ProgressView({ items }: { items: ProgressItem[] }) {
  return (
    <Suspense fallback={<ProgressSkeleton />}>
      <ProgressInner items={items} />
    </Suspense>
  );
}

function ProgressSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Загружаю прогресс…</p>
      <Skeleton className="h-28 w-full rounded-card" />
      <Skeleton className="mt-8 h-96 w-full rounded-card" />
    </div>
  );
}

type Confirm =
  | { kind: "all" }
  | { kind: "topic"; topic: TopicId }
  | null;

function ProgressInner({ items }: { items: ProgressItem[] }) {
  use(browser("Прогресс хранится в localStorage этого браузера."));
  const progress = useProgress();
  const { answers } = progress;
  const total = useMemo(() => tally(items, answers), [items, answers]);
  const byTopic = useMemo(() => tallyByTopic(TOPIC_IDS, items, answers), [items, answers]);
  const { strongest, weakest } = useMemo(() => rankTopics(byTopic), [byTopic]);
  const mistakes = useMemo(
    () => items.filter((q) => answers[q.id] && !answers[q.id].ok),
    [items, answers],
  );
  const lastQuestion = progress.last.qid
    ? items.find((q) => q.id === progress.last.qid)
    : undefined;

  const [confirm, setConfirm] = useState<Confirm>(null);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="summary-title">
        <h2 id="summary-title" className="sr-only">
          Итоги
        </h2>
        <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            <Stat label="Отвечено" value={`${total.answered}`} hint={`из ${total.total}`} />
            <Stat label="Верно" value={`${total.correct}`} />
            <Stat label="Ошибки сейчас" value={`${total.incorrect}`} />
            <Stat label="Точность" value={formatPercent(total.accuracy)} hint="доля верных среди отвеченных" />
          </dl>
          <ProgressBar
            total={total.total}
            correct={total.correct}
            incorrect={total.incorrect}
            label={`Верно ${total.correct}, ошибок ${total.incorrect}, без ответа ${total.total - total.answered} из ${total.total}`}
            className="mt-6 h-2.5"
          />
          <div className="mt-6 flex flex-wrap gap-2.5">
            {lastQuestion ? (
              <Link
                href={`/practice?${progress.last.filters ? `${progress.last.filters}&` : ""}q=${lastQuestion.number}`}
                className={buttonClass("primary")}
              >
                Продолжить с вопроса {lastQuestion.number}
                <ArrowRightIcon size={18} aria-hidden />
              </Link>
            ) : (
              <Link href="/practice" className={buttonClass("primary")}>
                Начать практику
                <ArrowRightIcon size={18} aria-hidden />
              </Link>
            )}
            {mistakes.length > 0 ? (
              <Link href="/practice?st=incorrect" className={buttonClass("secondary")}>
                Повторить ошибки ({mistakes.length})
              </Link>
            ) : null}
            {total.answered < total.total ? (
              <Link href="/practice?st=unanswered" className={buttonClass("secondary")}>
                Вопросы без ответа ({total.total - total.answered})
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="ranking-title">
        <h2 id="ranking-title" className="text-xl font-semibold tracking-[-0.01em] text-ink">
          Сильные и слабые темы
        </h2>
        {strongest.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <RankList
              title="Лучше всего"
              icon={<TrendUpIcon size={20} weight="bold" aria-hidden className="text-ok" />}
              items={strongest}
            />
            <RankList
              title="Стоит повторить"
              icon={<TrendDownIcon size={20} weight="bold" aria-hidden className="text-bad" />}
              items={weakest}
              withNotes
            />
          </div>
        ) : (
          <p className="mt-2 max-w-2xl text-ink-2">
            Появится, когда хотя бы в двух темах будет не меньше {MIN_ANSWERS_FOR_RANKING} ответов
            и результаты в них будут различаться.
          </p>
        )}
      </section>

      <section aria-labelledby="topics-title">
        <h2 id="topics-title" className="text-xl font-semibold tracking-[-0.01em] text-ink">
          По темам
        </h2>
        <div className="relative mt-4 overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-left text-[0.9375rem]">
            <thead className="border-b border-line bg-surface-2 text-sm text-ink-2">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Тема</th>
                <th scope="col" className="px-4 py-3 font-medium">Прогресс</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Точность</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  <span className="sr-only">Действия</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {byTopic.map((t) => {
                const topic = topicById.get(t.topic)!;
                return (
                  <tr key={t.topic}>
                    <th scope="row" className="px-4 py-3 font-medium text-ink">
                      <Link href={`/notes/${t.topic}`} className="underline-offset-4 hover:underline">
                        {topic.short}
                      </Link>
                    </th>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProgressBar
                          total={t.total}
                          correct={t.correct}
                          incorrect={t.incorrect}
                          label={`${topic.title}: верно ${t.correct}, ошибок ${t.incorrect}, всего ${t.total}`}
                          className="w-28 sm:w-40"
                        />
                        <span className="tabular-nums text-ink-2">
                          {t.answered}/{t.total}
                          {t.incorrect > 0 ? (
                            <span className="text-bad">, ошибок {t.incorrect}</span>
                          ) : null}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{formatPercent(t.accuracy)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link href={`/practice?topic=${t.topic}`} className={buttonClass("ghost", "sm")}>
                          Практика
                        </Link>
                        {t.answered > 0 ? (
                          <button
                            type="button"
                            onClick={() => setConfirm({ kind: "topic", topic: t.topic })}
                            className={buttonClass("ghost", "sm")}
                          >
                            Начать заново
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="mistakes-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="mistakes-title" className="text-xl font-semibold tracking-[-0.01em] text-ink">
            Ошибки
          </h2>
          {mistakes.length > 0 ? (
            <Link href="/practice?st=incorrect" className={buttonClass("primary", "sm")}>
              Решить все заново
            </Link>
          ) : null}
        </div>
        {mistakes.length === 0 ? (
          <p className="mt-2 text-ink-2">
            {total.answered === 0
              ? "Здесь появятся вопросы, на которые вы ответили неверно."
              : "Сейчас ошибок нет: все отвеченные вопросы решены верно."}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {mistakes.map((q) => {
              const record = answers[q.id];
              return (
                <li key={q.id}>
                  <Link
                    href={`/practice?st=incorrect&q=${q.number}`}
                    className="flex gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-5"
                  >
                    <span className="w-10 shrink-0 font-semibold tabular-nums text-bad">{q.number}</span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-ink">{q.text}</span>
                      <span className="mt-0.5 block text-sm text-ink-2">
                        {topicById.get(q.topic)!.short}, неверных попыток: {record.w}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <DataSection
        hasProgress={total.answered > 0}
        onReset={() => setConfirm({ kind: "all" })}
        message={message}
        setMessage={setMessage}
      />

      <ConfirmDialog
        confirm={confirm}
        topicCount={
          confirm?.kind === "topic" ? items.filter((q) => q.topic === confirm.topic).length : 0
        }
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.kind === "all") {
            resetAll();
            setMessage("Прогресс удалён.");
          } else if (confirm?.kind === "topic") {
            resetQuestions(items.filter((q) => q.topic === confirm.topic).map((q) => q.id));
            setMessage(`Тема «${topicById.get(confirm.topic)!.short}» начата заново.`);
          }
          setConfirm(null);
        }}
      />
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="mt-1">
        <span className="text-[1.75rem] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
          {value}
        </span>
        {hint ? <span className="ml-1.5 text-sm text-ink-3">{hint}</span> : null}
      </dd>
    </div>
  );
}

function RankList({
  title,
  icon,
  items,
  withNotes = false,
}: {
  title: string;
  icon: ReactNode;
  items: TopicTally[];
  withNotes?: boolean;
}) {
  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <h3 className="flex items-center gap-2 font-semibold text-ink">
        {icon}
        {title}
      </h3>
      <ol className="mt-3 flex flex-col gap-2.5">
        {items.map((t) => {
          const topic = topicById.get(t.topic)!;
          return (
            <li key={t.topic} className="flex items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate text-ink">{topic.short}</span>
                <span className="text-sm tabular-nums text-ink-2">
                  {formatPercent(t.accuracy)} верно из {t.answered}{" "}
                  {plural(t.answered, ["ответа", "ответов", "ответов"])}
                </span>
              </span>
              <Link
                href={withNotes ? `/notes/${t.topic}` : `/practice?topic=${t.topic}`}
                className={buttonClass("ghost", "sm", "shrink-0")}
              >
                {withNotes ? "Конспект" : "Практика"}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function DataSection({
  hasProgress,
  onReset,
  message,
  setMessage,
}: {
  hasProgress: boolean;
  onReset: () => void;
  message: string | null;
  setMessage: (m: string | null) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function download() {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bioprep-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Файл с прогрессом сохранён.");
  }

  async function upload(file: File) {
    const text = await file.text();
    const count = importProgress(text);
    setMessage(
      count === null
        ? "Не удалось прочитать файл: выберите файл, сохранённый кнопкой «Сохранить в файл»."
        : `Прогресс загружен: ${countLabel(count, ANSWER_FORMS)}.`,
    );
  }

  return (
    <section id="data" aria-labelledby="data-title" className="scroll-mt-20">
      <h2 id="data-title" className="text-xl font-semibold tracking-[-0.01em] text-ink">
        Где хранится прогресс
      </h2>
      <div className="mt-3 max-w-3xl space-y-3 leading-relaxed text-ink-2">
        <p>
          Ответы сохраняются только в этом браузере на этом устройстве (localStorage). Вход и
          сервер не нужны, но на телефоне и компьютере прогресс будет разным, а очистка данных
          браузера удалит его.
        </p>
        <p>
          Чтобы перенести прогресс, сохраните его в файл здесь и загрузите этот файл на другом
          устройстве. Загрузка заменяет текущий прогресс.
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={download} disabled={!hasProgress} className={buttonClass("secondary")}>
          <DownloadSimpleIcon size={18} aria-hidden />
          Сохранить в файл
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className={buttonClass("secondary")}>
          <UploadSimpleIcon size={18} aria-hidden />
          Загрузить из файла
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
        <button type="button" onClick={onReset} disabled={!hasProgress} className={buttonClass("danger")}>
          <TrashIcon size={18} aria-hidden />
          Удалить весь прогресс
        </button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm text-ink">
        {message}
      </p>
    </section>
  );
}

function ConfirmDialog({
  confirm,
  topicCount,
  onCancel,
  onConfirm,
}: {
  confirm: Confirm;
  /** Сколько вопросов в теме, которую предлагают начать заново */
  topicCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (confirm && !dialog.open) dialog.showModal();
    if (!confirm && dialog.open) dialog.close();
  }, [confirm]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  const topicTitle = confirm?.kind === "topic" ? topicById.get(confirm.topic)!.title : "";
  const count = topicCount;

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onClose={onCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-6 text-ink shadow-card backdrop:bg-ink/40"
    >
      <h2 id="confirm-title" className="text-lg font-semibold">
        {confirm?.kind === "all" ? "Удалить весь прогресс?" : "Начать тему заново?"}
      </h2>
      <p id="confirm-text" className="mt-2 text-ink-2">
        {confirm?.kind === "all"
          ? "Будут удалены все ответы и место, где вы остановились. Отменить это нельзя. Если нужно, сначала сохраните прогресс в файл."
          : `Ответы на ${countLabel(count, QUESTION_FORMS)} темы «${topicTitle}» будут удалены. Остальные темы не изменятся.`}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <button type="button" onClick={onCancel} className={buttonClass("secondary")} autoFocus>
          Отмена
        </button>
        <button type="button" onClick={onConfirm} className={buttonClass("danger")}>
          {confirm?.kind === "all" ? "Удалить прогресс" : "Удалить ответы темы"}
        </button>
      </div>
    </dialog>
  );
}
