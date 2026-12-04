/**
 * Прогресс хранится только в этом браузере (localStorage), без сервера и входа.
 * Чтобы перенести его на другое устройство, используйте экспорт и импорт
 * на странице «Прогресс».
 */
import { useSyncExternalStore } from "react";

export const STORAGE_KEY = "bioprep:v1";

export interface AnswerRecord {
  /** Индекс выбранного варианта (0 = A) */
  s: number;
  /** Ответ засчитан */
  ok: boolean;
  /** Сколько раз отвечали на вопрос */
  n: number;
  /** Сколько раз отвечали неверно */
  w: number;
  /** Время последнего ответа, мс */
  t: number;
}

export interface LastPosition {
  /** id последнего открытого вопроса */
  qid?: string;
  /** Строка фильтров практики (query string без q) */
  filters?: string;
}

export interface ProgressState {
  version: 1;
  answers: Record<string, AnswerRecord>;
  last: LastPosition;
}

export const EMPTY_PROGRESS: ProgressState = Object.freeze({
  version: 1,
  answers: Object.freeze({}) as Record<string, AnswerRecord>,
  last: Object.freeze({}) as LastPosition,
}) as ProgressState;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Проверяет и очищает данные из хранилища или из файла импорта. */
export function parseProgress(raw: unknown): ProgressState | null {
  if (!isRecord(raw) || raw.version !== 1 || !isRecord(raw.answers)) return null;
  const answers: Record<string, AnswerRecord> = {};
  for (const [id, value] of Object.entries(raw.answers)) {
    if (!isRecord(value)) continue;
    const { s, ok, n, w, t } = value;
    if (
      typeof s !== "number" ||
      !Number.isInteger(s) ||
      s < 0 ||
      s > 4 ||
      typeof ok !== "boolean"
    ) {
      continue;
    }
    answers[id] = {
      s,
      ok,
      n: typeof n === "number" && n > 0 ? Math.floor(n) : 1,
      w: typeof w === "number" && w >= 0 ? Math.floor(w) : ok ? 0 : 1,
      t: typeof t === "number" ? t : 0,
    };
  }
  const last: LastPosition = {};
  if (isRecord(raw.last)) {
    if (typeof raw.last.qid === "string") last.qid = raw.last.qid;
    if (typeof raw.last.filters === "string") last.filters = raw.last.filters;
  }
  return { version: 1, answers, last };
}

let state: ProgressState = EMPTY_PROGRESS;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readStorage(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    return parseProgress(JSON.parse(raw)) ?? EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = readStorage();
  // Синхронизация между вкладками одного браузера
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = readStorage();
    emit();
  });
}

let storageWarning = false;

function commit(next: ProgressState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    storageWarning = false;
  } catch {
    // Хранилище недоступно (например, приватный режим): прогресс живёт до перезагрузки.
    storageWarning = true;
  }
  emit();
}

export function isStorageUnavailable(): boolean {
  return storageWarning;
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ProgressState {
  ensureLoaded();
  return state;
}

function getServerSnapshot(): ProgressState {
  return EMPTY_PROGRESS;
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getProgress(): ProgressState {
  return getSnapshot();
}

export function recordAnswer(qid: string, selected: number, ok: boolean) {
  ensureLoaded();
  const prev = state.answers[qid];
  commit({
    ...state,
    answers: {
      ...state.answers,
      [qid]: {
        s: selected,
        ok,
        n: (prev?.n ?? 0) + 1,
        w: (prev?.w ?? 0) + (ok ? 0 : 1),
        t: Date.now(),
      },
    },
  });
}

export function setLastPosition(last: LastPosition) {
  ensureLoaded();
  if (state.last.qid === last.qid && state.last.filters === last.filters) return;
  commit({ ...state, last: { ...state.last, ...last } });
}

export function resetQuestions(ids: readonly string[]) {
  ensureLoaded();
  const remove = new Set(ids);
  const answers: Record<string, AnswerRecord> = {};
  for (const [id, record] of Object.entries(state.answers)) {
    if (!remove.has(id)) answers[id] = record;
  }
  commit({ ...state, answers });
}

export function resetAll() {
  ensureLoaded();
  commit({ version: 1, answers: {}, last: {} });
}

export function exportProgress(): string {
  ensureLoaded();
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
}

/** Возвращает число импортированных ответов или null, если файл не подходит. */
export function importProgress(text: string): number | null {
  ensureLoaded();
  let parsed: ProgressState | null = null;
  try {
    parsed = parseProgress(JSON.parse(text));
  } catch {
    return null;
  }
  if (!parsed) return null;
  commit(parsed);
  return Object.keys(parsed.answers).length;
}
