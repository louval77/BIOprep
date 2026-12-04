/**
 * Проверки контента: запускаются командой `npm test`.
 * Если вы добавили вопрос или раздел конспекта и тест упал,
 * сообщение подскажет, что исправить.
 */
import { describe, expect, it } from "vitest";
import { figures } from "./media";
import { notesByTopic } from "./notes";
import { questionInputs, questions, topicRanges, totals } from "./questions";
import { topics } from "./topics";
import { LETTERS, TOPIC_IDS, type DiagramId, type QuestionInput } from "./types";

const DIAGRAMS: DiagramId[] = [
  "cladogram",
  "cell-cycle",
  "growth-curves",
  "energy-pyramid",
  "punnett-dihybrid",
];

const allInputs: { topic: string; q: QuestionInput }[] = Object.entries(
  questionInputs,
).flatMap(([topic, list]) => list.map((q) => ({ topic, q })));

function markupProblems(text: string): string | null {
  const bold = text.match(/\*\*/g)?.length ?? 0;
  if (bold % 2 !== 0) return "непарные **";
  const stripped = text.replace(/[_^]\{[^{}]*\}/g, "");
  if (/[_^]\{/.test(stripped)) return "незакрытая скобка _{ или ^{";
  return null;
}

describe("темы", () => {
  it("совпадают со списком TOPIC_IDS и идут в том же порядке", () => {
    expect(topics.map((t) => t.id)).toEqual([...TOPIC_IDS]);
  });

  it("у каждой темы есть подтемы, id подтем уникальны во всём приложении", () => {
    const seen = new Set<string>();
    for (const topic of topics) {
      expect(topic.subtopics.length, topic.id).toBeGreaterThan(0);
      for (const sub of topic.subtopics) {
        expect(seen.has(sub.id), `повтор id подтемы «${sub.id}»`).toBe(false);
        seen.add(sub.id);
      }
    }
  });
});

describe("вопросы", () => {
  it("id вопросов уникальны", () => {
    const ids = allInputs.map(({ q }) => q.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
  });

  it("каждый вопрос заполнен корректно", () => {
    const problems: string[] = [];
    for (const { topic, q } of allInputs) {
      const where = `${topic}/${q.id}`;
      const t = topics.find((x) => x.id === topic)!;
      if (!t.subtopics.some((s) => s.id === q.sub)) {
        problems.push(`${where}: подтема «${q.sub}» не найдена в теме`);
      }
      if (q.options.length !== 5) problems.push(`${where}: нужно 5 вариантов`);
      if (q.options.some((o) => !o.trim())) problems.push(`${where}: пустой вариант`);
      const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
      if (answers.length === 0) problems.push(`${where}: нет ответа`);
      if (new Set(answers).size !== answers.length) {
        problems.push(`${where}: ответ повторяется`);
      }
      for (const a of answers) {
        if (!LETTERS.includes(a)) problems.push(`${where}: неверная буква ${a}`);
      }
      if (answers.length > 1 && !q.issue) {
        problems.push(`${where}: несколько верных ответов нужно пояснить в issue`);
      }
      if (q.explanation.trim().length < 20) {
        problems.push(`${where}: слишком короткое объяснение`);
      }
      for (const letter of Object.keys(q.why ?? {})) {
        if (answers.includes(letter as (typeof LETTERS)[number])) {
          problems.push(`${where}: why не должен описывать верный вариант ${letter}`);
        }
      }
      if (q.optionFigures && q.optionFigures.length !== q.options.length) {
        problems.push(`${where}: число картинок вариантов не совпадает с числом вариантов`);
      }
      if (q.diagram && !DIAGRAMS.includes(q.diagram)) {
        problems.push(`${where}: неизвестная схема ${q.diagram}`);
      }
      if (q.origin?.key === "corrected" && !q.issue) {
        problems.push(`${where}: исправленный ключ нужно пояснить в issue`);
      }
      const texts = [
        q.q,
        q.tail ?? "",
        q.explanation,
        q.trap ?? "",
        q.issue?.text ?? "",
        ...q.options,
        ...(q.list ?? []),
        ...Object.values(q.why ?? {}),
        ...(q.match ? [...q.match.left, ...q.match.right] : []),
      ];
      for (const text of texts) {
        const p = markupProblems(text);
        if (p) problems.push(`${where}: ${p} в «${text.slice(0, 40)}…»`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("оригинальные вопросы: 200 уникальных, без повторов номеров", () => {
    const originals = allInputs.filter(({ q }) => q.origin).map(({ q }) => q.origin!);
    const keys = originals.map((o) => `${o.doc}-${o.level}-${o.num}`);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    const byDoc = (doc: string) => originals.filter((o) => o.doc === doc).length;
    expect({
      doc10: byDoc("doc10"),
      doc11: byDoc("doc11"),
      pdf10: byDoc("pdf10"),
      pdf11: byDoc("pdf11"),
    }).toEqual({ doc10: 60, doc11: 60, pdf10: 60, pdf11: 20 });
    for (const o of originals) {
      expect(o.num).toBeGreaterThanOrEqual(1);
      expect(o.num).toBeLessThanOrEqual(20);
    }
  });

  it("повторы из ohrana_11_ru.pdf отмечены у всех 40 вопросов ohrana_10_ru.pdf", () => {
    // Уровни 2 и 3 файла 11 класса дословно повторяют уровни 1 и 3 файла 10 класса.
    const pdf11Level = { 1: 2, 3: 3 } as const;
    const problems: string[] = [];
    for (const { q } of allInputs) {
      const o = q.origin;
      if (o?.doc !== "pdf10" || o.level === 2) continue;
      const expected = `ohrana_11_ru.pdf, уровень ${pdf11Level[o.level]}, № ${o.num}`;
      if (o.alsoIn !== expected) problems.push(`${q.id}: ожидается alsoIn «${expected}»`);
    }
    expect(problems).toEqual([]);
  });

  it("в каждой теме есть оригинальные и дополнительные вопросы", () => {
    for (const range of topicRanges) {
      expect(range.original, `${range.topic}: нет оригинальных`).toBeGreaterThan(0);
      expect(range.generated, `${range.topic}: мало дополнительных`).toBeGreaterThanOrEqual(5);
    }
  });

  it("сквозная нумерация непрерывна, номера внутри темы с 1", () => {
    questions.forEach((q, i) => expect(q.number).toBe(i + 1));
    for (const range of topicRanges) {
      const list = questions.filter((q) => q.topic === range.topic);
      expect(list.length, `${range.topic}: нет вопросов`).toBeGreaterThan(0);
      list.forEach((q, i) => expect(q.indexInTopic).toBe(i + 1));
      expect(range.first).toBe(list[0].number);
      expect(range.last).toBe(list[list.length - 1].number);
    }
    expect(totals.questions).toBe(totals.original + totals.generated);
  });

  it("сначала оригинальные вопросы темы, затем дополнительные", () => {
    for (const topic of topics) {
      const sources = questions.filter((q) => q.topic === topic.id).map((q) => q.source);
      const firstGenerated = sources.indexOf("generated");
      if (firstGenerated >= 0) {
        expect(sources.slice(firstGenerated).every((s) => s === "generated")).toBe(true);
      }
    }
  });
});

describe("конспекты", () => {
  it("у каждой темы есть введение и раздел для каждой подтемы", () => {
    for (const topic of topics) {
      const notes = notesByTopic[topic.id];
      expect(notes.topic).toBe(topic.id);
      expect(notes.intro.trim().length, `${topic.id}: нет введения`).toBeGreaterThan(20);
      const sectionIds = notes.sections.map((s) => s.id);
      expect(sectionIds, `${topic.id}: разделы должны идти как подтемы`).toEqual(
        topic.subtopics.map((s) => s.id),
      );
      for (const section of notes.sections) {
        expect(section.md.trim().length, `${topic.id}#${section.id} пустой`).toBeGreaterThan(80);
      }
    }
  });

  it("ссылки на рисунки и схемы в конспектах существуют", () => {
    const problems: string[] = [];
    for (const notes of Object.values(notesByTopic)) {
      for (const section of notes.sections) {
        for (const m of section.md.matchAll(/\{\{(diagram|figure):([\w-]+)\}\}/g)) {
          const [, kind, id] = m;
          const ok =
            kind === "diagram"
              ? DIAGRAMS.includes(id as DiagramId)
              : Object.hasOwn(figures, id);
          if (!ok) problems.push(`${notes.topic}#${section.id}: ${kind}:${id}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
