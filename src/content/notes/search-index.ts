/**
 * Индекс для поиска по конспектам. Загружается в браузер только
 * при первом обращении к поиску (динамический import).
 */
import { markdownToText } from "@/lib/note-text";
import { normalizeForSearch } from "@/lib/inline";
import { topics } from "../topics";
import type { TopicId } from "../types";
import { notesByTopic } from "./index";

export interface NoteSearchEntry {
  topic: TopicId;
  topicTitle: string;
  /** id подтемы; пустая строка для введения темы */
  sub: string;
  title: string;
  text: string;
  norm: string;
  normTitle: string;
}

export const noteSearchEntries: NoteSearchEntry[] = topics.flatMap((topic) => {
  const notes = notesByTopic[topic.id];
  const intro: NoteSearchEntry = {
    topic: topic.id,
    topicTitle: topic.title,
    sub: "",
    title: topic.title,
    text: notes.intro,
    norm: normalizeForSearch(`${topic.title} ${topic.description} ${notes.intro}`),
    normTitle: normalizeForSearch(topic.title),
  };
  const sections = notes.sections.map((section) => {
    const sub = topic.subtopics.find((s) => s.id === section.id);
    const title = sub?.title ?? section.id;
    const text = markdownToText(section.md);
    return {
      topic: topic.id,
      topicTitle: topic.title,
      sub: section.id,
      title,
      text,
      norm: normalizeForSearch(`${title} ${text}`),
      normTitle: normalizeForSearch(title),
    };
  });
  return [intro, ...sections];
});

export interface NoteSearchResult {
  entry: NoteSearchEntry;
  snippet: string;
}

function fold(text: string) {
  return text.toLowerCase().replace(/ё/g, "е");
}

export function searchNotes(query: string, limit = 12): NoteSearchResult[] {
  const words = normalizeForSearch(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];
  const scored = noteSearchEntries
    .filter((e) => words.every((w) => e.norm.includes(w)))
    .map((entry) => ({
      entry,
      score: words.reduce((sum, w) => sum + (entry.normTitle.includes(w) ? 10 : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ entry }) => {
    const folded = fold(entry.text);
    const at = Math.max(0, folded.indexOf(words[0]));
    const start = Math.max(0, at - 60);
    const end = Math.min(entry.text.length, at + 110);
    const snippet = `${start > 0 ? "…" : ""}${entry.text.slice(start, end).trim()}${end < entry.text.length ? "…" : ""}`;
    return { entry, snippet };
  });
}
