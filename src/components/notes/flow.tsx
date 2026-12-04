import { renderInline } from "@/lib/markdown";

/** Схема-последовательность: шаги с пояснениями, стрелки между шагами. */
export function Flow({ steps }: { steps: { title: string; note: string | null }[] }) {
  return (
    <ol className="flex flex-col gap-0 sm:flex-row sm:flex-wrap sm:items-stretch" aria-label="Схема">
      {steps.map((step, i) => (
        <li key={i} className="flex flex-col sm:flex-row sm:items-center">
          <div className="rounded-option border border-line bg-surface px-3.5 py-2.5 sm:min-w-[9rem] sm:max-w-[14rem]">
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
          {i < steps.length - 1 ? (
            <span aria-hidden className="flex h-6 items-center justify-center text-ink-3 sm:h-auto sm:w-7">
              <svg width="14" height="14" viewBox="0 0 14 14" className="rotate-90 sm:rotate-0">
                <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
