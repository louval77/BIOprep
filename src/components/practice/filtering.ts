import type { Question, TopicId } from "@/content/types";
import { TOPIC_IDS } from "@/content/types";
import { normalizeForSearch } from "@/lib/inline";
import type { AnswerRecord } from "@/lib/progress";

export type SourceFilter = "original" | "generated";
export type StatusFilter = "unanswered" | "answered" | "correct" | "incorrect";

export interface Filters {
  topic: TopicId | null;
  source: SourceFilter | null;
  status: StatusFilter | null;
  find: string;
}

export const NO_FILTERS: Filters = { topic: null, source: null, status: null, find: "" };

const SOURCES: SourceFilter[] = ["original", "generated"];
const STATUSES: StatusFilter[] = ["unanswered", "answered", "correct", "incorrect"];

export function parseFilters(params: URLSearchParams): Filters {
  const topic = params.get("topic");
  const source = params.get("src");
  const status = params.get("st");
  return {
    topic: topic && (TOPIC_IDS as readonly string[]).includes(topic) ? (topic as TopicId) : null,
    source: source && (SOURCES as string[]).includes(source) ? (source as SourceFilter) : null,
    status: status && (STATUSES as string[]).includes(status) ? (status as StatusFilter) : null,
    find: (params.get("find") ?? "").slice(0, 100),
  };
}

/** Фильтры в виде строки запроса (без номера вопроса). */
export function filtersToQuery(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.topic) params.set("topic", filters.topic);
  if (filters.source) params.set("src", filters.source);
  if (filters.status) params.set("st", filters.status);
  if (filters.find.trim()) params.set("find", filters.find.trim());
  return params.toString();
}

export function hasFilters(filters: Filters): boolean {
  return Boolean(filters.topic || filters.source || filters.status || filters.find.trim());
}

const searchCache = new Map<string, string>();

/** Нормализованный текст вопроса для поиска: условие, пункты и варианты. */
export function searchText(q: Question): string {
  let text = searchCache.get(q.id);
  if (text === undefined) {
    text = normalizeForSearch(
      [
        String(q.number),
        q.q,
        ...(q.list ?? []),
        q.tail ?? "",
        ...q.options,
        ...(q.match ? [...q.match.left, ...q.match.right] : []),
      ].join(" "),
    );
    searchCache.set(q.id, text);
  }
  return text;
}

export function matchesFilters(
  q: Question,
  filters: Filters,
  answers: Record<string, AnswerRecord>,
  words: string[],
): boolean {
  if (filters.topic && q.topic !== filters.topic) return false;
  if (filters.source && q.source !== filters.source) return false;
  if (filters.status) {
    const record = answers[q.id];
    switch (filters.status) {
      case "unanswered":
        if (record) return false;
        break;
      case "answered":
        if (!record) return false;
        break;
      case "correct":
        if (!record?.ok) return false;
        break;
      case "incorrect":
        if (!record || record.ok) return false;
        break;
    }
  }
  if (words.length > 0) {
    const text = searchText(q);
    if (!words.every((w) => text.includes(w))) return false;
  }
  return true;
}

export function searchWords(find: string): string[] {
  return normalizeForSearch(find).split(" ").filter(Boolean);
}

/**
 * Список вопросов для навигации. Текущий вопрос остаётся в списке,
 * даже если перестал подходить под фильтр (например, после ответа
 * в режиме «Без ответа»), чтобы он не исчезал из-под рук.
 */
export function buildList(
  all: readonly Question[],
  filters: Filters,
  answers: Record<string, AnswerRecord>,
  stickyId: string | null,
): Question[] {
  const words = searchWords(filters.find);
  return all.filter((q) => q.id === stickyId || matchesFilters(q, filters, answers, words));
}

/**
 * Какой вопрос открыть, если номер не указан: последний открытый,
 * если он подходит под фильтры; иначе первый без ответа; иначе первый.
 */
export function pickStart(
  list: readonly Question[],
  answers: Record<string, AnswerRecord>,
  lastId: string | undefined,
): Question | null {
  if (list.length === 0) return null;
  const last = lastId ? list.find((q) => q.id === lastId) : undefined;
  if (last) return last;
  return list.find((q) => !answers[q.id]) ?? list[0];
}
