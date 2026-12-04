"use client";

import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenTextIcon,
  CheckCircleIcon,
  CheckIcon,
  LightbulbIcon,
  WarningIcon,
  XCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Diagram } from "@/components/diagrams";
import { FigureView } from "@/components/notes/figure-view";
import { buttonClass } from "@/components/ui/button";
import { keyLabels, originLabel } from "@/content/sources";
import { topicById } from "@/content/topics";
import { LETTERS, type IssueKind, type Question } from "@/content/types";
import { Inline } from "@/lib/inline";
import { recordAnswer, type AnswerRecord } from "@/lib/progress";
import { lowerFirst } from "@/lib/text";

const ISSUE_LABELS: Record<IssueKind, string> = {
  error: "Ошибка в исходном вопросе",
  ambiguous: "Неоднозначная формулировка",
  outdated: "Сведения могли устареть",
  note: "Уточнение к вопросу",
};

interface Props {
  q: Question;
  total: number;
  /** Сколько вопросов в теме */
  topicCount: number;
  record: AnswerRecord | undefined;
  /** Режим работы над ошибками: неверно решённый вопрос показывается заново */
  retryMode: boolean;
  /** Переместить фокус на заголовок (после перехода к вопросу) */
  focusOnMount: boolean;
  prevNumber: number | null;
  nextNumber: number | null;
  onNavigate: (number: number) => void;
}

function listLetters(indices: number[]) {
  return indices.map((i) => LETTERS[i]).join(indices.length === 2 ? " и " : ", ");
}

export function QuestionCard({
  q,
  total,
  topicCount,
  record,
  retryMode,
  focusOnMount,
  prevNumber,
  nextNumber,
  onNavigate,
}: Props) {
  const topic = topicById.get(q.topic)!;
  const sub = topic.subtopics.find((s) => s.id === q.sub);
  const [selected, setSelected] = useState<number | null>(null);
  const [fresh, setFresh] = useState(() => retryMode && record !== undefined && !record.ok);
  const [justAnswered, setJustAnswered] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const answered = record !== undefined && !fresh;
  const chosen = answered ? record.s : selected;
  const isCorrect = answered && record.ok;
  const notesHref = `/notes/${q.topic}#${q.sub}`;

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  useEffect(() => {
    if (justAnswered) feedbackRef.current?.focus({ preventScroll: true });
  }, [justAnswered]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (answered || selected === null) return;
    recordAnswer(q.id, selected, q.correct.includes(selected));
    setFresh(false);
    setJustAnswered(true);
  }

  function retry() {
    setFresh(true);
    setSelected(null);
    setJustAnswered(false);
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLInputElement>("input[type=radio]")?.focus();
    });
  }

  // Клавиши: 1–5 или A–E выбирают вариант, Enter проверяет или переходит дальше,
  // стрелки ← → листают вопросы (кроме случаев, когда фокус на вариантах).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("dialog")) return;
      const tag = target.tagName;
      const inputType = tag === "INPUT" ? (target as HTMLInputElement).type : "";
      const textEntry =
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable ||
        (tag === "INPUT" && inputType !== "radio");
      if (textEntry) return;

      if (!answered && e.key.length === 1) {
        const digit = "12345".indexOf(e.key);
        const letter = "abcde".indexOf(e.key.toLowerCase());
        const index = digit >= 0 ? digit : letter;
        if (index >= 0 && index < q.options.length) {
          e.preventDefault();
          setSelected(index);
          formRef.current
            ?.querySelectorAll<HTMLInputElement>("input[type=radio]")
            [index]?.focus();
          return;
        }
      }
      if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
        if (!answered && selected !== null) {
          e.preventDefault();
          submit();
        } else if (answered && nextNumber !== null) {
          e.preventDefault();
          onNavigate(nextNumber);
        }
        return;
      }
      if (inputType === "radio" && !answered) return;
      if (e.key === "ArrowRight" && nextNumber !== null) {
        e.preventDefault();
        onNavigate(nextNumber);
      } else if (e.key === "ArrowLeft" && prevNumber !== null) {
        e.preventDefault();
        onNavigate(prevNumber);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const preNotice =
    q.issue && (q.issue.kind === "error" || q.issue.kind === "ambiguous") && !answered;

  return (
    <article
      aria-labelledby={`q-${q.id}-title`}
      className="rounded-card border border-line bg-surface shadow-soft [overflow-wrap:anywhere]"
    >
      <header className="border-b border-line px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id={`q-${q.id}-title`}
            ref={headingRef}
            tabIndex={-1}
            className="text-[1.375rem] font-semibold tracking-[-0.015em] text-ink outline-none"
          >
            Вопрос {q.number}
            <span className="font-normal text-ink-3"> из {total}</span>
          </h2>
          <p className="text-sm tabular-nums text-ink-2">
            {q.indexInTopic}-й из {topicCount} в теме
          </p>
        </div>
        <p className="mt-1.5 text-[0.9375rem] text-ink-2">
          <Link href={`/notes/${q.topic}`} className="font-medium text-ink underline-offset-4 hover:underline">
            {topic.title}
          </Link>
          {sub ? <span className="text-ink-2">: {lowerFirst(sub.title)}</span> : null}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SourceBadge q={q} />
          <span className="inline-flex h-7 items-center rounded-full border border-line px-2.5 text-[0.8125rem] text-ink-2">
            Уровень {q.level}
          </span>
        </div>
      </header>

      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <div className="text-[1.125rem] leading-[1.6] text-ink hyphens-auto">
          <p>
            <Inline text={q.q} />
          </p>
          {q.list ? (
            <ul className="mt-3 flex flex-col gap-1.5">
              {q.list.map((item, i) => (
                <li key={i} className="rounded-control bg-surface-2 px-3.5 py-2 text-[1.0625rem]">
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          ) : null}
          {q.match ? <MatchTable match={q.match} /> : null}
          {q.tail ? (
            <p className="mt-3">
              <Inline text={q.tail} />
            </p>
          ) : null}
        </div>

        {q.figure ? <FigureView figure={q.figure} className="mt-5" maxWidth={560} /> : null}
        {q.diagram ? (
          <div className="mt-5">
            <Diagram id={q.diagram} />
          </div>
        ) : null}

        {preNotice ? (
          <p className="mt-5 flex gap-2.5 rounded-control border border-warn-line bg-warn-soft px-3.5 py-2.5 text-[0.9375rem] text-ink">
            <WarningIcon size={20} weight="bold" aria-hidden className="mt-0.5 shrink-0 text-warn" />
            <span>
              В исходном вопросе есть неточность. Отвечайте по смыслу: подробности появятся после
              ответа.
            </span>
          </p>
        ) : null}

        <form ref={formRef} onSubmit={submit} className="mt-6">
          <fieldset disabled={answered} className="min-w-0">
            <legend className="sr-only">Варианты ответа</legend>
            <div className={`grid gap-2.5 hyphens-auto ${q.optionFigures ? "sm:grid-cols-2" : ""}`}>
              {q.options.map((option, i) => {
                const isChosen = chosen === i;
                const isAnswer = q.correct.includes(i);
                const state = !answered
                  ? isChosen
                    ? "selected"
                    : "idle"
                  : isAnswer
                    ? "correct"
                    : isChosen
                      ? "wrong"
                      : "dim";
                return (
                  <OptionRow
                    key={i}
                    name={`q-${q.id}`}
                    index={i}
                    text={option}
                    figure={q.optionFigures?.[i]}
                    state={state}
                    chosen={isChosen}
                    celebrate={justAnswered && isChosen && isAnswer}
                    onSelect={() => setSelected(i)}
                  />
                );
              })}
            </div>
          </fieldset>

          {!answered ? (
            <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-5 mt-5 flex items-center gap-3 border-t border-line bg-surface px-5 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
              <button type="submit" disabled={selected === null} className={buttonClass("primary", "lg", "min-w-36")}>
                Проверить
              </button>
              <p className="hidden text-sm text-ink-3 lg:block">
                Клавиши: 1–5 выбрать, Enter проверить, ← → листать
              </p>
            </div>
          ) : null}
        </form>

        {answered ? (
          <Feedback
            q={q}
            record={record}
            isCorrect={isCorrect}
            animate={justAnswered}
            headingRef={feedbackRef}
            notesHref={notesHref}
            subTitle={sub?.title ?? topic.title}
            nextNumber={nextNumber}
            onNext={() => nextNumber !== null && onNavigate(nextNumber)}
            onRetry={retry}
          />
        ) : null}
      </div>

      <footer className="flex items-center justify-between gap-1 border-t border-line px-2 py-2.5 sm:gap-2 sm:px-5">
        <button
          type="button"
          onClick={() => prevNumber !== null && onNavigate(prevNumber)}
          disabled={prevNumber === null}
          className={buttonClass("ghost", "nav")}
        >
          <ArrowLeftIcon size={16} aria-hidden />
          <span className="sm:hidden">Назад</span>
          <span className="hidden sm:inline">Предыдущий</span>
        </button>
        <Link href={notesHref} className={buttonClass("ghost", "nav")}>
          <BookOpenTextIcon size={16} aria-hidden />
          Теория
        </Link>
        <button
          type="button"
          onClick={() => nextNumber !== null && onNavigate(nextNumber)}
          disabled={nextNumber === null}
          className={buttonClass("ghost", "nav")}
        >
          <span className="sm:hidden">Далее</span>
          <span className="hidden sm:inline">Следующий</span>
          <ArrowRightIcon size={16} aria-hidden />
        </button>
      </footer>
    </article>
  );
}

function SourceBadge({ q }: { q: Question }) {
  if (q.source === "original") {
    return (
      <span
        className="inline-flex min-h-7 items-center gap-1.5 rounded-[0.875rem] border border-accent/35 bg-accent-soft px-2.5 py-0.5 text-[0.8125rem] font-medium text-balance text-accent"
        title={q.origin ? originLabel(q.origin) : undefined}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        Оригинальный вопрос — предоставленные материалы
      </span>
    );
  }
  return (
    <span className="inline-flex min-h-7 items-center gap-1.5 rounded-[0.875rem] border border-info/35 bg-info-soft px-2.5 py-0.5 text-[0.8125rem] font-medium text-balance text-info">
      <span aria-hidden className="size-1.5 rounded-sm bg-current" />
      Дополнительный вопрос — сгенерирован ИИ
    </span>
  );
}

function MatchTable({ match }: { match: { left: string[]; right: string[] } }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <ol className="flex flex-col gap-1.5">
        {match.left.map((item, i) => (
          <li key={i} className="flex gap-2.5 rounded-control bg-surface-2 px-3.5 py-2 text-[1.0625rem]">
            <span className="font-semibold tabular-nums text-ink-2">{i + 1}.</span>
            <span>
              <Inline text={item} />
            </span>
          </li>
        ))}
      </ol>
      <ol className="flex flex-col gap-1.5">
        {match.right.map((item, i) => (
          <li key={i} className="flex gap-2.5 rounded-control border border-line px-3.5 py-2 text-[1.0625rem]">
            <span className="font-semibold text-ink-2">{String.fromCharCode(1072 + i)})</span>
            <span>
              <Inline text={item} />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

type OptionState = "idle" | "selected" | "correct" | "wrong" | "dim";

const OPTION_STYLES: Record<OptionState, { row: string; badge: string }> = {
  idle: {
    row: "border-line bg-surface hover:border-line-strong hover:bg-surface-2 cursor-pointer",
    badge: "border border-line-strong text-ink-2",
  },
  selected: {
    row: "border-accent bg-accent-soft cursor-pointer",
    badge: "bg-accent text-accent-ink",
  },
  correct: {
    row: "border-ok-line bg-ok-soft",
    badge: "bg-ok-strong text-white",
  },
  wrong: {
    row: "border-bad-line bg-bad-soft",
    badge: "bg-bad text-white",
  },
  dim: {
    row: "border-line bg-surface text-ink-2",
    badge: "border border-line text-ink-3",
  },
};

function OptionRow({
  name,
  index,
  text,
  figure,
  state,
  chosen,
  celebrate,
  onSelect,
}: {
  name: string;
  index: number;
  text: string;
  figure?: Question["figure"];
  state: OptionState;
  chosen: boolean;
  celebrate: boolean;
  onSelect: () => void;
}) {
  const style = OPTION_STYLES[state];
  const letter = LETTERS[index];
  return (
    <label
      className={`relative flex items-start gap-3.5 rounded-option border px-3.5 py-3 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent sm:px-4 ${style.row} ${
        celebrate ? "animate-pop" : ""
      }`}
    >
      <input
        type="radio"
        name={name}
        value={index}
        checked={chosen}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden
        className={`mt-px inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${style.badge}`}
      >
        {state === "correct" ? (
          <CheckIcon size={16} weight="bold" />
        ) : state === "wrong" ? (
          <XIcon size={16} weight="bold" />
        ) : (
          letter
        )}
      </span>
      <span className="min-w-0 flex-1 pt-0.5 text-[1.0625rem] leading-normal">
        <span className="sr-only">{letter}) </span>
        <Inline text={text} />
        {figure ? (
          <span className="mt-2 block max-w-[320px] rounded-control border border-line bg-figure-paper p-2">
            <Image
              src={figure.src}
              alt={figure.alt}
              sizes="320px"
              className="h-auto w-full"
            />
          </span>
        ) : null}
        {state === "correct" ? (
          <span className="mt-1 block text-sm font-medium text-ok">
            {chosen ? "Ваш ответ, верно" : "Верный ответ"}
          </span>
        ) : state === "wrong" ? (
          <span className="mt-1 block text-sm font-medium text-bad">Ваш ответ, неверно</span>
        ) : null}
      </span>
    </label>
  );
}

function Feedback({
  q,
  record,
  isCorrect,
  animate,
  headingRef,
  notesHref,
  subTitle,
  nextNumber,
  onNext,
  onRetry,
}: {
  q: Question;
  record: AnswerRecord;
  isCorrect: boolean;
  animate: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  notesHref: string;
  subTitle: string;
  nextNumber: number | null;
  onNext: () => void;
  onRetry: () => void;
}) {
  const chosenLetter = LETTERS[record.s];
  const whyWrong = !isCorrect ? q.why?.[chosenLetter] : undefined;
  const otherWhy = Object.entries(q.why ?? {}).filter(
    ([letter]) => isCorrect || letter !== chosenLetter,
  );
  const multiple = q.correct.length > 1;

  return (
    <section
      aria-labelledby={`q-${q.id}-result`}
      className={`mt-6 rounded-card border p-5 sm:p-6 ${
        isCorrect ? "border-ok-line bg-ok-soft/60" : "border-bad-line bg-bad-soft/60"
      } ${animate ? "animate-rise" : ""}`}
    >
      <h3
        id={`q-${q.id}-result`}
        ref={headingRef}
        tabIndex={-1}
        className={`flex items-center gap-2 text-lg font-semibold outline-none ${isCorrect ? "text-ok" : "text-bad"}`}
      >
        {isCorrect ? (
          <CheckCircleIcon size={26} weight="fill" aria-hidden className={animate ? "animate-pop" : ""} />
        ) : (
          <XCircleIcon size={26} weight="fill" aria-hidden />
        )}
        {isCorrect ? "Верно" : "Неверно"}
        {record.n > 1 ? (
          <span className="text-sm font-normal text-ink-2">попытка {record.n}</span>
        ) : null}
      </h3>

      {!isCorrect ? (
        <p className="mt-2 text-ink">
          {multiple ? "Засчитываются варианты " : "Правильный ответ: "}
          <strong className="font-semibold">{listLetters(q.correct)}</strong>
          {!multiple ? (
            <>
              {" "}
              (<Inline text={plainOption(q, q.correct[0])} />)
            </>
          ) : null}
          . Вы выбрали {chosenLetter}.
        </p>
      ) : multiple ? (
        <p className="mt-2 text-ink">
          Засчитываются варианты <strong className="font-semibold">{listLetters(q.correct)}</strong>.
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-4 text-[1.0625rem] leading-relaxed text-ink">
        {whyWrong ? (
          <div>
            <h4 className="font-semibold">Почему {chosenLetter} не подходит</h4>
            <p className="mt-1">
              <Inline text={whyWrong} />
            </p>
          </div>
        ) : null}
        <div>
          <h4 className="font-semibold">
            {isCorrect ? "Объяснение" : `Почему верно ${listLetters(q.correct)}`}
          </h4>
          <p className="mt-1">
            <Inline text={q.explanation} />
          </p>
        </div>
        {q.trap ? (
          <p className="flex gap-2.5 rounded-control bg-surface/70 px-3.5 py-2.5 text-[0.9875rem]">
            <LightbulbIcon size={20} weight="bold" aria-hidden className="mt-0.5 shrink-0 text-warn" />
            <span>
              <span className="font-semibold">Частая ошибка. </span>
              <Inline text={q.trap} />
            </span>
          </p>
        ) : null}
        {otherWhy.length > 0 ? (
          <details className="group rounded-control bg-surface/70 px-3.5 py-2.5 text-[0.9875rem]">
            <summary className="cursor-pointer font-medium text-ink marker:text-ink-3">
              {isCorrect ? "Почему другие варианты неверны" : "Разбор остальных вариантов"}
            </summary>
            <ul className="mt-2 flex flex-col gap-1.5">
              {otherWhy.map(([letter, text]) => (
                <li key={letter} className="flex gap-2">
                  <span className="font-semibold text-ink-2">{letter})</span>
                  <span>
                    <Inline text={text} />
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        {q.issue ? (
          <div className="flex gap-2.5 rounded-control border border-warn-line bg-warn-soft px-3.5 py-2.5 text-[0.9875rem]">
            <WarningIcon size={20} weight="bold" aria-hidden className="mt-0.5 shrink-0 text-warn" />
            <p>
              <span className="font-semibold">{ISSUE_LABELS[q.issue.kind]}. </span>
              <Inline text={q.issue.text} />
            </p>
          </div>
        ) : null}
        {q.origin ? (
          <p className="text-sm text-ink-2">
            Источник: {originLabel(q.origin)}; {keyLabels[q.origin.key]}
            {q.origin.alsoIn ? `. Тот же вопрос есть в ${q.origin.alsoIn}` : ""}.
            {q.edited ? ` Исправлена опечатка. ${q.edited}` : ""}
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        {nextNumber !== null ? (
          <button type="button" onClick={onNext} className={buttonClass("primary")}>
            Следующий вопрос
            <ArrowRightIcon size={18} aria-hidden />
          </button>
        ) : (
          <p className="flex h-11 items-center text-ink-2">Это последний вопрос в выборке.</p>
        )}
        <Link
          href={notesHref}
          className={buttonClass("secondary", "wrap")}
        >
          <BookOpenTextIcon size={18} aria-hidden className="shrink-0" />
          <span className="min-w-0 text-balance">Теория: {lowerFirst(subTitle)}</span>
        </Link>
        <button type="button" onClick={onRetry} className={buttonClass("ghost")}>
          <ArrowCounterClockwiseIcon size={18} aria-hidden />
          Ответить заново
        </button>
      </div>
    </section>
  );
}

function plainOption(q: Question, index: number) {
  return q.options[index];
}
