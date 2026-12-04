"use client";

import { CheckIcon, XIcon } from "@phosphor-icons/react";
import { memo, useEffect, useRef } from "react";
import { topicById } from "@/content/topics";
import type { Question, TopicId } from "@/content/types";
import type { AnswerRecord } from "@/lib/progress";

interface Props {
  list: Question[];
  currentId: string | null;
  answers: Record<string, AnswerRecord>;
  onSelect: (number: number) => void;
}

interface Group {
  topic: TopicId;
  items: Question[];
}

function groupByTopic(list: Question[]): Group[] {
  const groups: Group[] = [];
  for (const q of list) {
    const last = groups[groups.length - 1];
    if (last && last.topic === q.topic) last.items.push(q);
    else groups.push({ topic: q.topic, items: [q] });
  }
  return groups;
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-3.5 gap-y-1 text-[0.8125rem] text-ink-2" aria-label="Обозначения">
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="inline-flex size-4 items-center justify-center rounded-full bg-ok-strong text-white">
          <CheckIcon size={10} weight="bold" />
        </span>
        верно
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="inline-flex size-4 items-center justify-center rounded-full bg-bad text-white">
          <XIcon size={10} weight="bold" />
        </span>
        ошибка
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="inline-block size-4 rounded-full border border-line-strong bg-surface" />
        без ответа
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="inline-block size-4 rounded-full border-2 border-info bg-surface ring-2 ring-info/25" />
        текущий
      </li>
    </ul>
  );
}

const STATUS_TEXT = {
  correct: "верно",
  incorrect: "ошибка",
  unanswered: "без ответа",
};

/** «Планшет с лунками»: номера вопросов, сгруппированные по темам. */
export const Navigator = memo(function Navigator({
  list,
  currentId,
  answers,
  onSelect,
}: Props) {
  const currentRef = useRef<HTMLButtonElement>(null);

  // Прокрутить ближайший контейнер с data-nav-scroll к текущему вопросу
  useEffect(() => {
    const well = currentRef.current;
    const container = well?.closest<HTMLElement>("[data-nav-scroll]");
    if (!well || !container) return;
    const c = container.getBoundingClientRect();
    const w = well.getBoundingClientRect();
    if (c.height === 0) return;
    if (w.top < c.top + 48 || w.bottom > c.bottom - 16) {
      container.scrollBy({ top: w.top - c.top - c.height / 2 + w.height / 2 });
    }
  }, [currentId]);

  if (list.length === 0) {
    return <p className="text-sm text-ink-2">Нет вопросов по выбранным фильтрам.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {groupByTopic(list).map((group) => {
        const topic = topicById.get(group.topic)!;
        const first = group.items[0].number;
        const last = group.items[group.items.length - 1].number;
        const done = group.items.filter((q) => answers[q.id]).length;
        return (
          <section key={group.topic} aria-label={`${topic.title}, вопросы ${first}–${last}`}>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="truncate text-[0.875rem] font-semibold text-ink" title={topic.title}>
                {topic.short}
              </h3>
              <span className="shrink-0 text-xs tabular-nums text-ink-3">
                № {first}–{last}, {done}/{group.items.length}
              </span>
            </div>
            <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.125rem,1fr))] gap-1.5">
              {group.items.map((q) => {
                const record = answers[q.id];
                const status = !record ? "unanswered" : record.ok ? "correct" : "incorrect";
                const current = q.id === currentId;
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      ref={current ? currentRef : undefined}
                      onClick={() => onSelect(q.number)}
                      aria-current={current ? "true" : undefined}
                      aria-label={`Вопрос ${q.number}: ${STATUS_TEXT[status]}${current ? ", открыт сейчас" : ""}`}
                      className={`relative flex aspect-square w-full items-center justify-center rounded-full text-[0.8125rem] font-medium tabular-nums transition-[background-color,box-shadow] duration-150 ${
                        status === "correct"
                          ? "bg-ok-soft text-ok"
                          : status === "incorrect"
                            ? "bg-bad-soft text-bad"
                            : "border border-line-strong bg-surface text-ink-2 hover:bg-surface-2"
                      } ${current ? "ring-2 ring-info ring-offset-2 ring-offset-paper" : ""}`}
                    >
                      {q.number}
                      {status !== "unanswered" ? (
                        <span
                          aria-hidden
                          className={`absolute -right-0.5 -top-0.5 inline-flex size-3.5 items-center justify-center rounded-full text-white ${
                            status === "correct" ? "bg-ok-strong" : "bg-bad"
                          }`}
                        >
                          {status === "correct" ? (
                            <CheckIcon size={9} weight="bold" />
                          ) : (
                            <XIcon size={9} weight="bold" />
                          )}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
});
