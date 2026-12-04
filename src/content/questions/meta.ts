import type { QuestionMeta } from "@/lib/stats";
import { questions } from "./index";

/** Лёгкий список вопросов для клиентских компонентов главной и конспектов. */
export function getQuestionMeta(): QuestionMeta[] {
  return questions.map(({ id, topic, number, source }) => ({ id, topic, number, source }));
}
