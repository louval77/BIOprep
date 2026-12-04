"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useDeferredValue, useEffect, useId, useState } from "react";
import type { NoteSearchResult } from "@/content/notes/search-index";

type SearchModule = typeof import("@/content/notes/search-index");

let modulePromise: Promise<SearchModule> | null = null;
function loadIndex() {
  modulePromise ??= import("@/content/notes/search-index");
  return modulePromise;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const words = query
    .toLowerCase()
    .replace(/ё/g, "е")
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${words.map((w) => w.replace(/е/g, "[её]")).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[3px] bg-mint px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function NotesSearch({
  autoFocus = false,
  compact = false,
}: {
  autoFocus?: boolean;
  compact?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const [mod, setMod] = useState<SearchModule | null>(null);

  useEffect(() => {
    if (query && !mod) loadIndex().then(setMod);
  }, [query, mod]);

  const active = deferred.trim().length >= 2;
  const results: NoteSearchResult[] = active && mod ? mod.searchNotes(deferred) : [];

  return (
    <div role="search" className="relative">
      <label htmlFor={id} className="sr-only">
        Поиск по конспектам
      </label>
      <div className="relative">
        <MagnifyingGlassIcon
          size={18}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
        />
        <input
          id={id}
          type="search"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => void loadIndex().then(setMod)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по конспектам"
          autoComplete="off"
          className={`w-full rounded-control border border-line-strong bg-surface pl-9 pr-9 text-ink placeholder:text-ink-3 focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent ${
            compact ? "h-10 text-[0.9375rem]" : "h-12 text-base"
          } [&::-webkit-search-cancel-button]:hidden`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Очистить поиск"
            className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
          >
            <XIcon size={16} aria-hidden />
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="sr-only">
        {active && mod ? `Найдено разделов: ${results.length}` : ""}
      </p>

      {active ? (
        <div className="mt-2 overflow-hidden rounded-card border border-line bg-surface shadow-card">
          {!mod ? (
            <p className="px-4 py-3 text-sm text-ink-2">Загружаю конспекты…</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-2">
              Ничего не найдено. Попробуйте другое слово или его начало, например «митоз» или «фотосинт».
            </p>
          ) : (
            <ul className="relative max-h-[60vh] divide-y divide-line overflow-y-auto">
              {results.map(({ entry, snippet }) => (
                <li key={`${entry.topic}-${entry.sub}`}>
                  <Link
                    href={`/notes/${entry.topic}${entry.sub ? `#${entry.sub}` : ""}`}
                    onClick={() => setQuery("")}
                    className="block px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <span className="block text-sm text-ink-3">{entry.topicTitle}</span>
                    <span className="block font-medium text-ink">
                      <Highlight text={entry.title} query={deferred} />
                    </span>
                    {!compact ? (
                      <span className="mt-0.5 line-clamp-2 block text-sm text-ink-2">
                        <Highlight text={snippet} query={deferred} />
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
