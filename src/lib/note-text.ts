/** Простой текст из Markdown конспекта: для поиска. Без зависимостей, работает в браузере. */
export function markdownToText(src: string): string {
  return src
    .replace(/\{\{flow([\s\S]*?)\}\}/g, (_, body: string) => body.replace(/::/g, " "))
    .replace(/\{\{(diagram|figure):[\w-]+\}\}/g, " ")
    .replace(/^\s*>\s*\[!(DEF|EXAM|TRAP|NOTE)\]/gim, " ")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*#+\s*/gm, "")
    .replace(/^\s*\|?[-:| ]+\|?\s*$/gm, " ")
    .replace(/\|/g, " ")
    .replace(/\*\*/g, "")
    .replace(/[_^]\{([^{}]*)\}/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
