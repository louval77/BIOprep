import { topics } from "../topics";
import {
  LETTERS,
  type Letter,
  type Question,
  type QuestionInput,
  type TopicId,
} from "../types";
import chemistry from "./chemistry";
import proteins from "./proteins";
import nucleic from "./nucleic";
import cell from "./cell";
import energy from "./energy";
import photosynthesis from "./photosynthesis";
import proteinSynthesis from "./protein-synthesis";
import cellDivision from "./cell-division";
import reproduction from "./reproduction";
import genetics from "./genetics";
import variation from "./variation";
import biotech from "./biotech";
import nervous from "./nervous";
import circulation from "./circulation";
import homeostasis from "./homeostasis";
import plants from "./plants";
import evolution from "./evolution";
import ecology from "./ecology";
import conservation from "./conservation";

/** Вопросы по темам. Чтобы добавить вопрос, допишите его в файл нужной темы. */
export const questionInputs: Record<TopicId, QuestionInput[]> = {
  chemistry,
  proteins,
  nucleic,
  cell,
  energy,
  photosynthesis,
  "protein-synthesis": proteinSynthesis,
  "cell-division": cellDivision,
  reproduction,
  genetics,
  variation,
  biotech,
  nervous,
  circulation,
  homeostasis,
  plants,
  evolution,
  ecology,
  conservation,
};

function letterIndex(letter: Letter): number {
  return LETTERS.indexOf(letter);
}

/**
 * Порядок внутри темы: сначала оригинальные вопросы, затем дополнительные;
 * внутри каждой группы по порядку подтем (как в конспекте), затем по уровню.
 * Сортировка устойчива: при равенстве сохраняется порядок в файле.
 */
function orderWithinTopic(topicId: TopicId, list: QuestionInput[]): QuestionInput[] {
  const topic = topics.find((t) => t.id === topicId)!;
  const subOrder = new Map(topic.subtopics.map((s, i) => [s.id, i]));
  return list
    .map((q, i) => ({ q, i }))
    .sort((a, b) => {
      const src = Number(!a.q.origin) - Number(!b.q.origin);
      if (src !== 0) return src;
      const sub = (subOrder.get(a.q.sub) ?? 99) - (subOrder.get(b.q.sub) ?? 99);
      if (sub !== 0) return sub;
      const lvl = a.q.level - b.q.level;
      if (lvl !== 0) return lvl;
      return a.i - b.i;
    })
    .map(({ q }) => q);
}

function buildQuestions(): Question[] {
  const result: Question[] = [];
  let number = 0;
  for (const topic of topics) {
    const ordered = orderWithinTopic(topic.id, questionInputs[topic.id]);
    ordered.forEach((input, i) => {
      number += 1;
      const answers = Array.isArray(input.answer) ? input.answer : [input.answer];
      const { answer: _answer, ...rest } = input;
      void _answer;
      result.push({
        ...rest,
        topic: topic.id,
        number,
        indexInTopic: i + 1,
        correct: answers.map(letterIndex),
        source: input.origin ? "original" : "generated",
      });
    });
  }
  return result;
}

/** Все вопросы со сквозной нумерацией 1…N. */
export const questions: Question[] = buildQuestions();

export const questionById = new Map(questions.map((q) => [q.id, q]));
export const questionByNumber = new Map(questions.map((q) => [q.number, q]));

export interface TopicRange {
  topic: TopicId;
  first: number;
  last: number;
  count: number;
  original: number;
  generated: number;
}

/** Диапазоны номеров по темам, например «Генетика: № 151–188». */
export const topicRanges: TopicRange[] = topics.map((t) => {
  const list = questions.filter((q) => q.topic === t.id);
  return {
    topic: t.id,
    first: list[0]?.number ?? 0,
    last: list[list.length - 1]?.number ?? 0,
    count: list.length,
    original: list.filter((q) => q.source === "original").length,
    generated: list.filter((q) => q.source === "generated").length,
  };
});

export const topicRangeById = new Map(topicRanges.map((r) => [r.topic, r]));

export const totals = {
  questions: questions.length,
  original: questions.filter((q) => q.source === "original").length,
  generated: questions.filter((q) => q.source === "generated").length,
  topics: topics.length,
};
