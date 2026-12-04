import type { TopicId } from "@/content/types";

/**
 * Тема и подтема вопроса, открытого в практике прямо сейчас.
 * Нужна навигации: «Конспекты» из практики открывает тему текущего вопроса.
 */
export interface PracticeContext {
  topic: TopicId;
  sub: string;
}

let context: PracticeContext | null = null;
const listeners = new Set<() => void>();

export function setPracticeContext(next: PracticeContext | null) {
  if (context?.topic === next?.topic && context?.sub === next?.sub) return;
  context = next;
  for (const listener of listeners) listener();
}

export function subscribePracticeContext(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPracticeContext() {
  return context;
}
