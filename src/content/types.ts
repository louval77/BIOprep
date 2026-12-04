/**
 * Типы учебного контента.
 *
 * Контент (темы, конспекты, вопросы) хранится отдельно от интерфейса в папке
 * src/content. Чтобы добавить вопрос или раздел конспекта, достаточно изменить
 * файлы данных: интерфейс подхватит их автоматически. Правила проверяются
 * тестами в src/content/content.test.ts (npm test).
 */
import type { StaticImageData } from "next/image";

export const TOPIC_IDS = [
  "chemistry",
  "proteins",
  "nucleic",
  "cell",
  "energy",
  "photosynthesis",
  "protein-synthesis",
  "cell-division",
  "reproduction",
  "genetics",
  "variation",
  "biotech",
  "nervous",
  "circulation",
  "homeostasis",
  "plants",
  "evolution",
  "ecology",
  "conservation",
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

export interface Subtopic {
  /** Якорь раздела в конспекте: /notes/<topic>#<id> */
  id: string;
  title: string;
}

export interface Topic {
  id: TopicId;
  title: string;
  /** Короткое название для навигации и узких экранов */
  short: string;
  description: string;
  subtopics: Subtopic[];
}

export const LETTERS = ["A", "B", "C", "D", "E"] as const;
export type Letter = (typeof LETTERS)[number];
export type Level = 1 | 2 | 3;

/** Исходные документы с вопросами */
export type DocId = "doc10" | "doc11" | "pdf10" | "pdf11";

/**
 * Откуда взят правильный ответ:
 * - document: ключ из документа, проверен и подтверждён;
 * - corrected: ключ документа оказался неверным и исправлен (см. issue);
 * - derived: в документе нет ключа, ответ определён самостоятельно.
 */
export type AnswerKeySource = "document" | "corrected" | "derived";

export interface Origin {
  doc: DocId;
  level: Level;
  /** Номер вопроса внутри уровня в исходном документе */
  num: number;
  key: AnswerKeySource;
  /** Где ещё встречается тот же вопрос (дубликаты в документах) */
  alsoIn?: string;
}

export interface Figure {
  src: StaticImageData;
  alt: string;
  caption?: string;
}

export type DiagramId =
  | "cladogram"
  | "cell-cycle"
  | "growth-curves"
  | "energy-pyramid"
  | "punnett-dihybrid";

export type IssueKind = "error" | "ambiguous" | "outdated" | "note";

export interface Issue {
  /**
   * error: ошибка в документе (неверный ключ, повтор вариантов, опечатка);
   * ambiguous: формулировка допускает несколько трактовок;
   * outdated: факт мог измениться со временем;
   * note: уточнение, которое полезно знать.
   */
  kind: IssueKind;
  text: string;
}

/**
 * Вопрос в том виде, в котором он записан в файлах данных.
 * Текст поддерживает простую разметку: **жирный**, _{нижний индекс}, ^{верхний индекс}.
 */
export interface QuestionInput {
  /** Постоянный идентификатор: по нему сохраняется прогресс. Не меняйте его. */
  id: string;
  /** id подтемы из src/content/topics.ts */
  sub: string;
  /** Уровень сложности: 1 лёгкий, 2 средний, 3 сложный */
  level: Level;
  /** Есть только у оригинальных вопросов из предоставленных материалов */
  origin?: Origin;
  /** Текст вопроса */
  q: string;
  /** Пункты (утверждения I, II, III, события 1, 2, 3 и т. п.) после текста вопроса */
  list?: string[];
  /** Текст после списка */
  tail?: string;
  /** Задание на соответствие: левая и правая колонки */
  match?: { left: string[]; right: string[] };
  figure?: Figure;
  diagram?: DiagramId;
  /** Варианты ответа A–E */
  options: string[];
  /** Варианты-изображения (если варианты ответа даны картинками) */
  optionFigures?: Figure[];
  /** Правильный ответ. Массив, если засчитываются несколько вариантов. */
  answer: Letter | Letter[];
  /** Почему верный ответ верен; ключевая идея */
  explanation: string;
  /** Почему неверны конкретные варианты */
  why?: Partial<Record<Letter, string>>;
  /** Типичная ошибка или ловушка */
  trap?: string;
  /** Замечание к вопросу: ошибка в документе, неоднозначность и т. п. */
  issue?: Issue;
  /** Если в тексте оригинала исправлена опечатка: что было в документе */
  edited?: string;
}

/** Вопрос после нормализации: с глобальным номером и индексами ответов */
export interface Question extends Omit<QuestionInput, "answer"> {
  topic: TopicId;
  /** Глобальный сквозной номер (1…N) */
  number: number;
  /** Номер внутри темы (1…M) */
  indexInTopic: number;
  /** Индексы засчитываемых вариантов (0 = A) */
  correct: number[];
  source: "original" | "generated";
}

export interface NoteSection {
  /** Совпадает с id подтемы */
  id: string;
  /** Markdown (GFM) + блоки {{diagram:…}}, {{figure:…}}, {{flow … }} */
  md: string;
}

export interface TopicNotes {
  topic: TopicId;
  /** Вводный абзац темы */
  intro: string;
  sections: NoteSection[];
}
