/**
 * Разбор текста конспектов. Выполняется на сервере при сборке:
 * в браузер попадает готовый HTML, а не библиотека Markdown.
 *
 * Помимо обычного Markdown (GFM: таблицы, списки) поддерживаются:
 *   _{2} и ^{+}           нижний и верхний индексы
 *   > [!DEF] Заголовок    выноски: DEF (определение), EXAM (важно для экзамена),
 *   > текст…              TRAP (частая ошибка), NOTE (заметка)
 *   {{diagram:cell-cycle}} схема из src/components/diagrams
 *   {{figure:replicationFork}} рисунок из src/content/media
 *   {{flow                 схема-последовательность: каждая строка
 *   Шаг :: пояснение       «название :: пояснение»
 *   }}
 */
import { Marked } from "marked";
import type { FigureId } from "@/content/media";
import type { DiagramId } from "@/content/types";

export type CalloutKind = "def" | "exam" | "trap" | "note";

export type NoteBlock =
  | { kind: "html"; html: string }
  | { kind: "callout"; type: CalloutKind; title: string | null; html: string }
  | { kind: "diagram"; id: DiagramId }
  | { kind: "figure"; id: FigureId }
  | { kind: "flow"; steps: { title: string; note: string | null }[] };

const marked = new Marked({ gfm: true, breaks: false });

/** _{x} → <sub>x</sub>, ^{x} → <sup>x</sup> */
export function applyIndexes(text: string): string {
  return text
    .replace(/_\{([^{}]*)\}/g, "<sub>$1</sub>")
    .replace(/\^\{([^{}]*)\}/g, "<sup>$1</sup>");
}

/** Подпись прокручиваемой области таблицы: «Таблица: столбец 1, столбец 2…» */
function tableLabel(tableHtml: string): string {
  const head = tableHtml.match(/<thead>([\s\S]*?)<\/thead>/)?.[1] ?? "";
  const cells = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)]
    .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);
  const label = cells.length ? `Таблица: ${cells.join(", ")}` : "Таблица";
  return label.replace(/"/g, "&quot;");
}

export function renderMarkdown(src: string): string {
  const html = marked.parse(applyIndexes(src), { async: false }) as string;
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
    // Пустая ячейка заголовка (первый столбец с названиями строк) получает скрытую подпись
    const filled = table.replace(/<th([^>]*)><\/th>/g, '<th$1><span class="sr-only">Признак</span></th>');
    return `<div class="table-wrap" role="region" aria-label="${tableLabel(table)}" tabindex="0">${filled}</div>`;
  });
}

/** Строчная разметка без абзацев: для заголовков, шагов схем и т. п. */
export function renderInline(src: string): string {
  return marked.parseInline(applyIndexes(src), { async: false }) as string;
}

const CALLOUT = /^>\s*\[!(DEF|EXAM|TRAP|NOTE)\]\s*(.*)$/i;

export function parseNote(src: string): NoteBlock[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: NoteBlock[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const text = buffer.join("\n").trim();
    if (text) blocks.push({ kind: "html", html: renderMarkdown(text) });
    buffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    const single = trimmed.match(/^\{\{(diagram|figure):([\w-]+)\}\}$/);
    if (single) {
      flush();
      if (single[1] === "diagram") blocks.push({ kind: "diagram", id: single[2] as DiagramId });
      else blocks.push({ kind: "figure", id: single[2] as FigureId });
      continue;
    }

    if (trimmed === "{{flow") {
      flush();
      const steps: { title: string; note: string | null }[] = [];
      for (i += 1; i < lines.length && lines[i].trim() !== "}}"; i++) {
        const step = lines[i].trim();
        if (!step) continue;
        const [title, ...rest] = step.split("::");
        steps.push({ title: title.trim(), note: rest.length ? rest.join("::").trim() : null });
      }
      blocks.push({ kind: "flow", steps });
      continue;
    }

    const callout = trimmed.match(CALLOUT);
    if (callout) {
      flush();
      const body: string[] = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith(">")) {
        i += 1;
        body.push(lines[i].trim().replace(/^>\s?/, ""));
      }
      blocks.push({
        kind: "callout",
        type: callout[1].toLowerCase() as CalloutKind,
        title: callout[2].trim() || null,
        html: renderMarkdown(body.join("\n")),
      });
      continue;
    }

    buffer.push(line);
  }
  flush();
  return blocks;
}
