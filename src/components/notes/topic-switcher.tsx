"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";

/** Выбор темы на узких экранах, где нет боковой панели. */
export function TopicSwitcher({
  current,
  options,
}: {
  current: string;
  options: { id: string; title: string }[];
}) {
  const router = useRouter();
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">
        Тема
      </label>
      <select
        id={id}
        value={current}
        onChange={(e) => router.push(`/notes/${e.target.value}`)}
        className="h-11 w-full rounded-control border border-line-strong bg-surface px-3 text-ink"
      >
        {options.map((o, i) => (
          <option key={o.id} value={o.id}>
            {i + 1}. {o.title}
          </option>
        ))}
      </select>
    </div>
  );
}
