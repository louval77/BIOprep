import type { DocId, Origin } from "./types";

export interface SourceDoc {
  id: DocId;
  /** Полное название для страницы «О материалах» */
  title: string;
  /** Короткое название для подписи под вопросом */
  short: string;
  /** Сколько вопросов в документе всего */
  total: number;
  /** Был ли в документе ключ ответов */
  hasKey: boolean;
  note: string;
}

export const sourceDocs: SourceDoc[] = [
  {
    id: "doc10",
    title: "Тест по биологии, 10 класс (Word)",
    short: "Тест 10 класса",
    total: 60,
    hasKey: true,
    note: "3 уровня по 20 вопросов, ключ ответов в документе. Каждый ответ ключа проверен.",
  },
  {
    id: "doc11",
    title: "Тест по биологии, 11 класс (Word)",
    short: "Тест 11 класса",
    total: 60,
    hasKey: false,
    note: "3 уровня по 20 вопросов, ключа нет. Ответы определены самостоятельно.",
  },
  {
    id: "pdf10",
    title: "ohrana_10_ru.pdf",
    short: "ohrana_10_ru.pdf",
    total: 60,
    hasKey: false,
    note: "3 уровня по 20 вопросов, ключа нет. Ответы определены самостоятельно.",
  },
  {
    id: "pdf11",
    title: "ohrana_11_ru.pdf",
    short: "ohrana_11_ru.pdf",
    total: 60,
    hasKey: false,
    note: "40 из 60 вопросов совпадают с ohrana_10_ru.pdf (уровни 2 и 3 повторяют уровни 1 и 3 файла 10 класса), поэтому в приложение вошли 20 уникальных вопросов уровня 1.",
  },
];

export const sourceById = new Map(sourceDocs.map((d) => [d.id, d]));

export const keyLabels: Record<Origin["key"], string> = {
  document: "ответ по ключу документа, проверен",
  corrected: "ключ документа исправлен",
  derived: "в документе нет ключа, ответ определён при проверке",
};

/** «Тест 10 класса, уровень 1, № 11» */
export function originLabel(origin: Origin): string {
  const doc = sourceById.get(origin.doc);
  return `${doc?.short ?? origin.doc}, уровень ${origin.level}, № ${origin.num}`;
}
