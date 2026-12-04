import { Fragment, type ReactNode } from "react";

/**
 * Простая строчная разметка для текстов вопросов:
 *   **жирный**, _{нижний индекс}, ^{верхний индекс}, перевод строки \n.
 * Пример: "C_{6}H_{12}O_{6}", "I^{A}i", "**не**".
 */
const TOKEN = /(\*\*[^*]+\*\*|_\{[^}]*\}|\^\{[^}]*\}|\n)/g;

export function Inline({ text }: { text: string }): ReactNode {
  const parts = text.split(TOKEN);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part === "\n") return <br key={i} />;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("_{") && part.endsWith("}")) {
      return <sub key={i}>{part.slice(2, -1)}</sub>;
    }
    if (part.startsWith("^{") && part.endsWith("}")) {
      return <sup key={i}>{part.slice(2, -1)}</sup>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Текст без разметки: для поиска, подсказок и aria-label. */
export function plain(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/_\{([^}]*)\}/g, "$1")
    .replace(/\^\{([^}]*)\}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Нормализация для поиска: регистр, ё→е, лишние символы. */
export function normalizeForSearch(text: string): string {
  return plain(text)
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
