"use client";

import Link from "next/link";
import { Suspense, use, useMemo } from "react";
import { browser } from "react-dom";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { TopicId } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { tally, type QuestionMeta } from "@/lib/stats";

interface Props {
  topic: TopicId;
  meta: QuestionMeta[];
  variant?: "inline" | "bar";
}

/** Прогресс по теме: число ответов и ошибок. Только в браузере. */
export function TopicProgress(props: Props) {
  return (
    <Suspense fallback={<span className="inline-block h-5" aria-hidden />}>
      <TopicProgressInner {...props} />
    </Suspense>
  );
}

function TopicProgressInner({ topic, meta, variant = "inline" }: Props) {
  use(browser("Прогресс хранится в localStorage этого браузера."));
  const { answers } = useProgress();
  const t = useMemo(
    () => tally(meta.filter((q) => q.topic === topic), answers),
    [meta, topic, answers],
  );
  const label = `Отвечено ${t.answered} из ${t.total}, ошибок ${t.incorrect}`;

  if (variant === "bar") {
    return (
      <div className="flex items-center gap-3">
        <ProgressBar total={t.total} correct={t.correct} incorrect={t.incorrect} label={label} className="max-w-40" />
        <span className="shrink-0 text-sm tabular-nums text-ink-2">
          {t.answered}/{t.total}
        </span>
      </div>
    );
  }

  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
      <span>
        Отвечено <span className="font-medium tabular-nums text-ink">{t.answered}</span> из{" "}
        <span className="tabular-nums">{t.total}</span>
      </span>
      {t.incorrect > 0 ? (
        <Link
          href={`/practice?topic=${topic}&st=incorrect`}
          className="font-medium text-bad underline-offset-4 hover:underline"
        >
          Разобрать ошибки ({t.incorrect})
        </Link>
      ) : null}
    </p>
  );
}
