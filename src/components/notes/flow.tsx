import { renderInline } from "@/lib/markdown";

/**
 * Схема-последовательность: пронумерованные шаги сверху вниз, соединённые линией.
 * Вертикальная раскладка одинаково читается на любой ширине и не рвёт цепочку
 * на переносах строк.
 */
export function Flow({ steps }: { steps: { title: string; note: string | null }[] }) {
  return (
    <ol className="rounded-card border border-line bg-surface px-4 py-4 sm:px-5" aria-label="Последовательность">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={i} className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
            {last ? null : (
              <span aria-hidden className="absolute bottom-0 left-[0.875rem] top-7 w-px -translate-x-1/2 bg-line-strong" />
            )}
            <span
              aria-hidden
              className="relative flex size-7 items-center justify-center rounded-full border border-line-strong bg-surface-2 text-xs font-semibold tabular-nums text-ink-2"
            >
              {i + 1}
            </span>
            <div className={last ? "pt-[0.2rem]" : "pb-4 pt-[0.2rem]"}>
              <p
                className="text-[0.9375rem] font-semibold leading-snug text-ink"
                dangerouslySetInnerHTML={{ __html: renderInline(step.title) }}
              />
              {step.note ? (
                <p
                  className="mt-0.5 text-sm leading-snug text-ink-2"
                  dangerouslySetInnerHTML={{ __html: renderInline(step.note) }}
                />
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
