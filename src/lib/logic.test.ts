/**
 * Проверки логики приложения: склонения, разбор сохранённого прогресса,
 * подсчёт статистики и фильтры практики.
 */
import { describe, expect, it } from "vitest";
import {
  buildList,
  filtersToQuery,
  NO_FILTERS,
  parseFilters,
  pickStart,
} from "@/components/practice/filtering";
import { questions, topicRanges } from "@/content/questions";
import { TOPIC_IDS } from "@/content/types";
import { countLabel, plural, QUESTION_FORMS } from "./plural";
import { parseProgress, type AnswerRecord } from "./progress";
import { rankTopics, tally, tallyByTopic } from "./stats";
import { lowerFirst } from "./text";

function answer(ok: boolean, s = 0): AnswerRecord {
  return { s, ok, n: 1, w: ok ? 0 : 1, t: 0 };
}

describe("plural", () => {
  it.each([
    [0, "вопросов"],
    [1, "вопрос"],
    [2, "вопроса"],
    [4, "вопроса"],
    [5, "вопросов"],
    [11, "вопросов"],
    [12, "вопросов"],
    [14, "вопросов"],
    [21, "вопрос"],
    [22, "вопроса"],
    [33, "вопроса"],
    [111, "вопросов"],
    [412, "вопросов"],
  ])("%i → %s", (n, word) => {
    expect(plural(n, QUESTION_FORMS)).toBe(word);
  });

  it("countLabel ставит число перед словом", () => {
    expect(countLabel(23, QUESTION_FORMS)).toBe("23 вопроса");
  });
});

describe("lowerFirst", () => {
  it.each([
    ["Элементы и неорганические вещества", "элементы и неорганические вещества"],
    ["Кислородный этап: цикл Кребса и ЭТЦ", "кислородный этап: цикл Кребса и ЭТЦ"],
    ["ДНК: строение и расчёты", "ДНК: строение и расчёты"],
    ["АТФ", "АТФ"],
    ["C₃-, C₄- и CAM-растения", "C₃-, C₄- и CAM-растения"],
    ["", ""],
  ])("%s → %s", (input, output) => {
    expect(lowerFirst(input)).toBe(output);
  });
});

describe("parseProgress", () => {
  it("отклоняет чужие и повреждённые данные", () => {
    expect(parseProgress(null)).toBeNull();
    expect(parseProgress([])).toBeNull();
    expect(parseProgress({ version: 2, answers: {} })).toBeNull();
    expect(parseProgress({ version: 1, answers: [] })).toBeNull();
  });

  it("отбрасывает неверные записи и дополняет недостающие поля", () => {
    const parsed = parseProgress({
      version: 1,
      answers: {
        good: { s: 2, ok: true, n: 3, w: 1, t: 5 },
        minimal: { s: 0, ok: false },
        badIndex: { s: 7, ok: true },
        badOk: { s: 1, ok: "yes" },
        notObject: 5,
      },
      last: { qid: "good", filters: "topic=cell", extra: 1 },
    });
    expect(parsed).not.toBeNull();
    expect(Object.keys(parsed!.answers).sort()).toEqual(["good", "minimal"]);
    expect(parsed!.answers.good).toEqual({ s: 2, ok: true, n: 3, w: 1, t: 5 });
    expect(parsed!.answers.minimal).toEqual({ s: 0, ok: false, n: 1, w: 1, t: 0 });
    expect(parsed!.last).toEqual({ qid: "good", filters: "topic=cell" });
  });
});

describe("статистика", () => {
  const [q1, q2, q3] = questions;

  it("считает верные, неверные и точность", () => {
    const result = tally([q1, q2, q3], { [q1.id]: answer(true), [q2.id]: answer(false) });
    expect(result).toEqual({ total: 3, answered: 2, correct: 1, incorrect: 1, accuracy: 0.5 });
  });

  it("без ответов точность не определена", () => {
    expect(tally([q1], {}).accuracy).toBeNull();
  });

  it("сильные и слабые темы не пересекаются и требуют достаточно ответов", () => {
    const answers: Record<string, AnswerRecord> = {};
    const byTopic = (topic: string) => questions.filter((q) => q.topic === topic);
    for (const q of byTopic("chemistry").slice(0, 4)) answers[q.id] = answer(true);
    for (const q of byTopic("cell").slice(0, 4)) answers[q.id] = answer(false);
    for (const q of byTopic("genetics").slice(0, 2)) answers[q.id] = answer(true);

    const tallies = tallyByTopic(TOPIC_IDS, questions, answers);
    const { strongest, weakest } = rankTopics(tallies);
    expect(strongest.map((t) => t.topic)).toEqual(["chemistry"]);
    expect(weakest.map((t) => t.topic)).toEqual(["cell"]);
  });

  it("при одинаковой точности сильных и слабых тем нет", () => {
    const answers: Record<string, AnswerRecord> = {};
    for (const q of questions.filter((q) => q.topic === "chemistry").slice(0, 3)) {
      answers[q.id] = answer(true);
    }
    for (const q of questions.filter((q) => q.topic === "cell").slice(0, 3)) {
      answers[q.id] = answer(true);
    }
    const { strongest, weakest } = rankTopics(tallyByTopic(TOPIC_IDS, questions, answers));
    expect(strongest).toEqual([]);
    expect(weakest).toEqual([]);
  });
});

describe("фильтры практики", () => {
  it("игнорирует неизвестные значения в адресе", () => {
    const filters = parseFilters(new URLSearchParams("topic=astro&src=web&st=maybe&find=клетка"));
    expect(filters).toEqual({ topic: null, source: null, status: null, find: "клетка" });
  });

  it("фильтры переживают запись в адрес и обратное чтение", () => {
    const filters = { topic: "ecology", source: "original", status: "incorrect", find: "азот" } as const;
    expect(parseFilters(new URLSearchParams(filtersToQuery(filters)))).toEqual(filters);
    expect(filtersToQuery(NO_FILTERS)).toBe("");
  });

  it("тема и источник дают нужное число вопросов", () => {
    const ecology = topicRanges.find((r) => r.topic === "ecology")!;
    const list = buildList(questions, { ...NO_FILTERS, topic: "ecology" }, {}, null);
    expect(list).toHaveLength(ecology.count);
    expect(list[0].number).toBe(ecology.first);
    const originals = buildList(
      questions,
      { ...NO_FILTERS, topic: "ecology", source: "original" },
      {},
      null,
    );
    expect(originals.every((q) => q.source === "original" && q.topic === "ecology")).toBe(true);
    expect(originals.length).toBeLessThan(list.length);
  });

  it("статусы отбирают отвеченные, верные и ошибки; текущий вопрос не пропадает", () => {
    const [a, b, c] = questions;
    const answers = { [a.id]: answer(true), [b.id]: answer(false) };
    const pick = (status: "unanswered" | "answered" | "correct" | "incorrect") =>
      buildList(questions, { ...NO_FILTERS, status }, answers, null);
    expect(pick("correct")).toEqual([a]);
    expect(pick("incorrect")).toEqual([b]);
    expect(pick("answered")).toEqual([a, b]);
    expect(pick("unanswered")[0]).toBe(c);
    expect(pick("unanswered")).toHaveLength(questions.length - 2);
    const sticky = buildList(questions, { ...NO_FILTERS, status: "unanswered" }, answers, a.id);
    expect(sticky[0]).toBe(a);
  });

  it("поиск не зависит от регистра, буквы ё и разметки", () => {
    const withMito = buildList(questions, { ...NO_FILTERS, find: "МИТОХОНДРИ" }, {}, null);
    expect(withMito.length).toBeGreaterThan(0);
    // слово с «ё» находится и при наборе через «е»
    const withYo = questions.find((q) => /[а-я]*ё[а-я]*/.test(q.q))!;
    const word = withYo.q.match(/[а-я]*ё[а-я]*/)![0];
    const found = buildList(questions, { ...NO_FILTERS, find: word.replace(/ё/g, "е") }, {}, null);
    expect(found).toContain(withYo);
    const byNumber = buildList(questions, { ...NO_FILTERS, find: "250" }, {}, null);
    expect(byNumber.some((q) => q.number === 250)).toBe(true);
  });

  it("стартовый вопрос: последний открытый, иначе первый без ответа", () => {
    const [a, b, c] = questions;
    expect(pickStart([a, b, c], {}, c.id)).toBe(c);
    expect(pickStart([a, b, c], { [a.id]: answer(true) }, undefined)).toBe(b);
    expect(pickStart([a, b], { [a.id]: answer(true), [b.id]: answer(true) }, "unknown")).toBe(a);
    expect(pickStart([], {}, undefined)).toBeNull();
  });
});
