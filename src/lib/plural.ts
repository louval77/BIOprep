/**
 * Форма русского слова после числа.
 * forms: [для 1, 21, 31…; для 2–4, 22–24…; для 0, 5–20, 25…],
 * например plural(21, ["вопрос", "вопроса", "вопросов"]) → "вопрос".
 */
export function plural(n: number, forms: readonly [string, string, string]): string {
  const mod10 = Math.abs(n) % 10;
  const mod100 = Math.abs(n) % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

/** Число и слово в нужной форме: countLabel(23, QUESTION) → "23 вопроса". */
export function countLabel(n: number, forms: readonly [string, string, string]): string {
  return `${n} ${plural(n, forms)}`;
}

export const QUESTION_FORMS = ["вопрос", "вопроса", "вопросов"] as const;
export const ANSWER_FORMS = ["ответ", "ответа", "ответов"] as const;
export const TOPIC_FORMS = ["тема", "темы", "тем"] as const;
