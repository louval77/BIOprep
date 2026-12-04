"use client";

import { FunnelSimpleIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import type { TopicRange } from "@/content/questions";
import { topicById } from "@/content/topics";
import type { TopicId } from "@/content/types";
import { hasFilters, type Filters, type SourceFilter, type StatusFilter } from "./filtering";

interface Props {
  filters: Filters;
  ranges: TopicRange[];
  total: number;
  shown: number;
  onChange: (next: Filters) => void;
  onGoTo: (number: number) => boolean;
}

const SOURCE_OPTIONS: { value: SourceFilter | null; label: string }[] = [
  { value: null, label: "Все" },
  { value: "original", label: "Оригинальные" },
  { value: "generated", label: "ИИ" },
];

const STATUS_OPTIONS: { value: StatusFilter | ""; label: string }[] = [
  { value: "", label: "Любой статус" },
  { value: "unanswered", label: "Без ответа" },
  { value: "answered", label: "С ответом" },
  { value: "correct", label: "Решены верно" },
  { value: "incorrect", label: "Ошибки" },
];

const fieldClass =
  "h-11 w-full rounded-control border border-line-strong bg-surface px-3 text-[0.9375rem] text-ink focus:border-accent";

export function FiltersBar({ filters, ranges, total, shown, onChange, onGoTo }: Props) {
  const ids = {
    topic: useId(),
    status: useId(),
    find: useId(),
    goto: useId(),
    gotoError: useId(),
    source: useId(),
  };
  const [find, setFind] = useState(filters.find);
  const [goto, setGoto] = useState("");
  const [gotoError, setGotoError] = useState<string | null>(null);

  // Синхронизация поля поиска, если фильтры поменялись извне (ссылка, сброс)
  const [prevFind, setPrevFind] = useState(filters.find);
  if (prevFind !== filters.find) {
    setPrevFind(filters.find);
    setFind(filters.find);
  }

  useEffect(() => {
    if (find === filters.find) return;
    const timer = setTimeout(() => onChange({ ...filters, find }), 250);
    return () => clearTimeout(timer);
  }, [find, filters, onChange]);

  function submitGoto(event: FormEvent) {
    event.preventDefault();
    const n = Number(goto);
    if (!Number.isInteger(n) || n < 1 || n > total) {
      setGotoError(`Введите номер от 1 до ${total}`);
      return;
    }
    setGotoError(null);
    if (onGoTo(n)) setGoto("");
  }

  const active = hasFilters(filters);

  return (
    <section aria-label="Фильтры вопросов" className="rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <label htmlFor={ids.topic} className="mb-1.5 block text-sm text-ink-2">
            Тема
          </label>
          <select
            id={ids.topic}
            value={filters.topic ?? ""}
            onChange={(e) => onChange({ ...filters, topic: (e.target.value || null) as TopicId | null })}
            className={fieldClass}
          >
            <option value="">Все темы, № 1–{total}</option>
            {ranges.map((r) => (
              <option key={r.topic} value={r.topic}>
                {topicById.get(r.topic)!.short}, № {r.first}–{r.last}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.status} className="mb-1.5 block text-sm text-ink-2">
            Статус
          </label>
          <select
            id={ids.status}
            value={filters.status ?? ""}
            onChange={(e) =>
              onChange({ ...filters, status: (e.target.value || null) as StatusFilter | null })
            }
            className={fieldClass}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="md:col-span-2 xl:col-span-1">
          <legend className="mb-1.5 block text-sm text-ink-2">Источник</legend>
          <div className="grid h-11 grid-cols-3 rounded-control border border-line-strong bg-surface p-1">
            {SOURCE_OPTIONS.map((o) => {
              const checked = filters.source === o.value;
              return (
                <label
                  key={o.label}
                  className={`flex cursor-pointer items-center justify-center rounded-[7px] px-1.5 text-center text-[0.8125rem] font-medium leading-tight transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                    checked ? "bg-accent text-accent-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name={ids.source}
                    className="sr-only"
                    checked={checked}
                    onChange={() => onChange({ ...filters, source: o.value })}
                  />
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <label htmlFor={ids.find} className="sr-only">
            Поиск по тексту вопросов
          </label>
          <div className="relative">
            <MagnifyingGlassIcon
              size={18}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <input
              id={ids.find}
              type="search"
              value={find}
              onChange={(e) => setFind(e.target.value)}
              placeholder="Поиск по тексту вопросов и вариантов"
              autoComplete="off"
              className={`${fieldClass} pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden`}
            />
            {find ? (
              <button
                type="button"
                onClick={() => {
                  setFind("");
                  onChange({ ...filters, find: "" });
                }}
                aria-label="Очистить поиск"
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                <XIcon size={16} aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
        <form onSubmit={submitGoto} className="flex items-start gap-2" noValidate>
          <div>
            <label htmlFor={ids.goto} className="sr-only">
              Перейти к вопросу по номеру
            </label>
            <input
              id={ids.goto}
              inputMode="numeric"
              pattern="[0-9]*"
              value={goto}
              onChange={(e) => {
                setGoto(e.target.value.replace(/\D/g, "").slice(0, 4));
                setGotoError(null);
              }}
              placeholder="№"
              aria-invalid={gotoError ? true : undefined}
              aria-describedby={gotoError ? ids.gotoError : undefined}
              className={`${fieldClass} w-24 text-center tabular-nums`}
            />
          </div>
          <button type="submit" className={buttonClass("secondary")}>
            Перейти
          </button>
        </form>
      </div>
      {gotoError ? (
        <p id={ids.gotoError} role="alert" className="mt-2 text-sm text-bad">
          {gotoError}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-2">
        <p aria-live="polite" className="flex items-center gap-1.5">
          <FunnelSimpleIcon size={16} aria-hidden />
          {active ? (
            <span>
              Показано <span className="font-medium tabular-nums text-ink">{shown}</span> из{" "}
              <span className="tabular-nums">{total}</span>
            </span>
          ) : (
            <span>
              Все вопросы: <span className="font-medium tabular-nums text-ink">{total}</span>
            </span>
          )}
        </p>
        {active ? (
          <button
            type="button"
            onClick={() => {
              setFind("");
              onChange({ topic: null, source: null, status: null, find: "" });
            }}
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            Сбросить фильтры
          </button>
        ) : null}
      </div>
    </section>
  );
}
