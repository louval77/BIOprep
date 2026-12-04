"use client";

import { SquaresFourIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { browser } from "react-dom";
import { setPracticeContext } from "@/components/shell/practice-context";
import { buttonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { questionByNumber, questions, topicRangeById, topicRanges } from "@/content/questions";
import { setLastPosition, useProgress } from "@/lib/progress";
import { useMediaQuery } from "@/lib/use-media-query";
import { FiltersBar } from "./filters-bar";
import {
  buildList,
  filtersToQuery,
  hasFilters,
  NO_FILTERS,
  parseFilters,
  pickStart,
  type Filters,
} from "./filtering";
import { Legend, Navigator } from "./navigator";
import { QuestionCard } from "./question-card";

const URL_KEYS = ["q", "topic", "src", "st", "find"];

function practiceUrl(filters: Filters, number: number | null) {
  const qs = filtersToQuery(filters);
  const parts = [qs, number !== null ? `q=${number}` : ""].filter(Boolean);
  return `/practice${parts.length ? `?${parts.join("&")}` : ""}`;
}

export function Practice() {
  return (
    <Suspense fallback={<PracticeSkeleton />}>
      <PracticeInner />
    </Suspense>
  );
}

export function PracticeSkeleton() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6 lg:pt-8" aria-busy="true">
      <p className="sr-only">Загружаю вопросы…</p>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-5 h-40 w-full rounded-card" />
      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <Skeleton className="h-[32rem] w-full rounded-card" />
        <Skeleton className="hidden h-[32rem] w-full rounded-card lg:block" />
      </div>
    </div>
  );
}

function PracticeInner() {
  use(browser("Практика читает прогресс из localStorage."));
  const params = useSearchParams();
  const progress = useProgress();
  const { answers } = progress;

  const urlHasState = URL_KEYS.some((key) => params.has(key));
  const filters = useMemo(
    () => parseFilters(urlHasState ? params : new URLSearchParams(progress.last.filters ?? "")),
    [params, urlHasState, progress.last.filters],
  );
  const requestedNumber = urlHasState ? Number(params.get("q")) : NaN;
  const requested = Number.isInteger(requestedNumber)
    ? questionByNumber.get(requestedNumber)
    : undefined;

  const baseList = useMemo(() => buildList(questions, filters, answers, null), [filters, answers]);
  // Без номера в адресе открываем последний вопрос, если он подходит под фильтры
  const [startId] = useState(() => progress.last.qid);
  const current = requested ?? pickStart(baseList, answers, startId) ?? null;
  const list = useMemo(
    () =>
      current && !baseList.includes(current)
        ? buildList(questions, filters, answers, current.id)
        : baseList,
    [baseList, current, filters, answers],
  );

  const index = current ? list.indexOf(current) : -1;
  const prevNumber = index > 0 ? list[index - 1].number : null;
  const nextNumber = index >= 0 && index < list.length - 1 ? list[index + 1].number : null;
  const answeredInList = list.filter((q) => answers[q.id]).length;

  const [focusToken, setFocusToken] = useState(0);
  const sheetRef = useRef<HTMLDialogElement>(null);
  // Сетку номеров (сотни кнопок) рисуем только там, где её видно: в боковой панели
  // на широком экране или в открытой шторке на узком. Иначе она рендерилась бы дважды.
  const isWide = useMediaQuery("(min-width: 64rem)");
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (isWide) sheetRef.current?.close();
  }, [isWide]);

  // Адрес страницы всегда отражает фильтры и номер вопроса: им можно поделиться,
  // а после перезагрузки откроется тот же вопрос.
  useEffect(() => {
    const target = practiceUrl(filters, current?.number ?? null);
    if (window.location.pathname + window.location.search !== target) {
      window.history.replaceState(null, "", target);
    }
    if (current) setLastPosition({ qid: current.id, filters: filtersToQuery(filters) });
  }, [filters, current]);

  useEffect(() => {
    if (current) setPracticeContext({ topic: current.topic, sub: current.sub });
  }, [current]);

  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    return () => {
      setPracticeContext(null);
      sheet?.close();
    };
  }, []);

  const navigate = useCallback(
    (number: number) => {
      window.history.replaceState(null, "", practiceUrl(filters, number));
      setFocusToken((t) => t + 1);
      sheetRef.current?.close();
    },
    [filters],
  );

  const changeFilters = useCallback(
    (next: Filters) => {
      const nextBase = buildList(questions, next, answers, null);
      const keep = current && nextBase.includes(current) ? current : null;
      const start = keep ?? pickStart(nextBase, answers, undefined);
      window.history.replaceState(null, "", practiceUrl(next, start?.number ?? null));
    },
    [answers, current],
  );

  const goTo = useCallback(
    (number: number) => {
      const q = questionByNumber.get(number);
      if (!q) return false;
      const inList = buildList(questions, filters, answers, null).includes(q);
      window.history.replaceState(null, "", practiceUrl(inList ? filters : NO_FILTERS, number));
      setFocusToken((t) => t + 1);
      return true;
    },
    [filters, answers],
  );

  const retryMode = filters.status === "incorrect";

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6 lg:pt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
          {retryMode ? "Работа над ошибками" : "Практика"}
        </h1>
        <p className="text-sm text-ink-2">
          В выборке отвечено{" "}
          <span className="font-medium tabular-nums text-ink">{answeredInList}</span> из{" "}
          <span className="tabular-nums">{list.length}</span>.{" "}
          <Link href="/progress" className="font-medium text-accent underline-offset-4 hover:underline">
            Весь прогресс
          </Link>
        </p>
      </div>

      <FiltersBar
        filters={filters}
        ranges={topicRanges}
        total={questions.length}
        shown={list.length}
        onChange={changeFilters}
        onGoTo={goTo}
      />

      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => {
                setSheetOpen(true);
                sheetRef.current?.showModal();
              }}
              className={buttonClass("secondary", "md")}
            >
              <SquaresFourIcon size={18} aria-hidden />
              Все вопросы
            </button>
            {current ? (
              <span className="text-sm tabular-nums text-ink-2">
                {index + 1} из {list.length} в выборке
              </span>
            ) : null}
          </div>

          {current ? (
            <QuestionCard
              key={current.id}
              q={current}
              total={questions.length}
              topicCount={topicRangeById.get(current.topic)!.count}
              record={answers[current.id]}
              retryMode={retryMode}
              focusOnMount={focusToken > 0}
              prevNumber={prevNumber}
              nextNumber={nextNumber}
              onNavigate={navigate}
            />
          ) : (
            <EmptyState filters={filters} onReset={() => changeFilters(NO_FILTERS)} />
          )}
        </div>

        {isWide ? (
          <aside aria-label="Навигация по вопросам">
            <div
              data-nav-scroll
              className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-card border border-line bg-surface p-4"
            >
              <h2 className="text-[0.9375rem] font-semibold text-ink">Вопросы</h2>
              <div className="mt-2">
                <Legend />
              </div>
              <div className="mt-4">
                <Navigator
                  list={list}
                  currentId={current?.id ?? null}
                  answers={answers}
                  onSelect={navigate}
                />
              </div>
            </div>
          </aside>
        ) : null}
      </div>

      <dialog
        ref={sheetRef}
        aria-label="Все вопросы"
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-[18px] border border-line bg-surface p-0 text-ink backdrop:bg-ink/40 open:animate-sheet lg:hidden"
        onClose={() => setSheetOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-semibold">Все вопросы</h2>
          <button
            type="button"
            onClick={() => sheetRef.current?.close()}
            aria-label="Закрыть"
            className="inline-flex size-10 items-center justify-center rounded-control text-ink-2 hover:bg-surface-2"
          >
            <XIcon size={20} aria-hidden />
          </button>
        </div>
        <div data-nav-scroll className="relative max-h-[calc(85dvh-4rem)] overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
          <Legend />
          {sheetOpen ? (
            <div className="mt-4">
              <Navigator
                list={list}
                currentId={current?.id ?? null}
                answers={answers}
                onSelect={navigate}
              />
            </div>
          ) : null}
        </div>
      </dialog>
    </div>
  );
}

function EmptyState({ filters, onReset }: { filters: Filters; onReset: () => void }) {
  const onlyMistakes =
    filters.status === "incorrect" && !filters.topic && !filters.source && !filters.find;
  return (
    <div className="rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
      {onlyMistakes ? (
        <>
          <h2 className="text-xl font-semibold text-ink">Ошибок нет</h2>
          <p className="mx-auto mt-2 max-w-md text-ink-2">
            Все отвеченные вопросы решены верно. Продолжите с вопросов без ответа.
          </p>
          <Link href="/practice?st=unanswered" className={buttonClass("primary", "md", "mt-5")}>
            Вопросы без ответа
          </Link>
        </>
      ) : (
        <>
          <h2 className="text-xl font-semibold text-ink">Нет вопросов по этим фильтрам</h2>
          <p className="mx-auto mt-2 max-w-md text-ink-2">
            {hasFilters(filters)
              ? "Измените тему, статус или текст поиска, либо сбросьте фильтры."
              : "Вопросы не найдены."}
          </p>
          <button type="button" onClick={onReset} className={buttonClass("primary", "md", "mt-5")}>
            Сбросить фильтры
          </button>
        </>
      )}
    </div>
  );
}
