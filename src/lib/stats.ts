import type { AnswerRecord } from "./progress";
import type { TopicId } from "@/content/types";

/** Минимум сведений о вопросе, нужный для подсчёта прогресса. */
export interface QuestionMeta {
  id: string;
  topic: TopicId;
  number: number;
  source: "original" | "generated";
}

export type QuestionStatus = "unanswered" | "correct" | "incorrect";

export function statusOf(
  answers: Record<string, AnswerRecord>,
  id: string,
): QuestionStatus {
  const record = answers[id];
  if (!record) return "unanswered";
  return record.ok ? "correct" : "incorrect";
}

export interface Tally {
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  /** Доля верных среди отвеченных, 0…1; null, если ответов нет */
  accuracy: number | null;
}

export function tally(
  list: readonly QuestionMeta[],
  answers: Record<string, AnswerRecord>,
): Tally {
  let correct = 0;
  let incorrect = 0;
  for (const q of list) {
    const record = answers[q.id];
    if (!record) continue;
    if (record.ok) correct += 1;
    else incorrect += 1;
  }
  const answered = correct + incorrect;
  return {
    total: list.length,
    answered,
    correct,
    incorrect,
    accuracy: answered > 0 ? correct / answered : null,
  };
}

export interface TopicTally extends Tally {
  topic: TopicId;
}

export function tallyByTopic(
  topicIds: readonly TopicId[],
  list: readonly QuestionMeta[],
  answers: Record<string, AnswerRecord>,
): TopicTally[] {
  return topicIds.map((topic) => ({
    topic,
    ...tally(
      list.filter((q) => q.topic === topic),
      answers,
    ),
  }));
}

/** Минимум ответов в теме, чтобы делать выводы о сильных и слабых темах. */
export const MIN_ANSWERS_FOR_RANKING = 3;

/**
 * Сильные и слабые темы: только темы с достаточным числом ответов.
 * Одна тема не попадает в оба списка.
 */
export function rankTopics(
  tallies: readonly TopicTally[],
  limit = 3,
): { strongest: TopicTally[]; weakest: TopicTally[] } {
  const eligible = tallies.filter(
    (t) => t.answered >= MIN_ANSWERS_FOR_RANKING && t.accuracy !== null,
  );
  if (eligible.length < 2) return { strongest: [], weakest: [] };
  const values = eligible.map((t) => t.accuracy!);
  if (Math.max(...values) === Math.min(...values)) {
    return { strongest: [], weakest: [] };
  }
  const byAccuracy = [...eligible].sort(
    (a, b) => b.accuracy! - a.accuracy! || b.answered - a.answered,
  );
  const half = Math.min(limit, Math.floor(eligible.length / 2));
  const strongest = byAccuracy.slice(0, half);
  const weakest = byAccuracy.slice(-half).reverse();
  return { strongest, weakest };
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return `${Math.round(value * 100)}%`;
}
