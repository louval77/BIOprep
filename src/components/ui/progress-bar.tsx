/**
 * Полоса прогресса: верные (зелёный), ошибки (красный, со штриховкой),
 * без ответа (пусто). Числа всегда дублируются текстом рядом.
 */
export function ProgressBar({
  total,
  correct,
  incorrect,
  label,
  className = "",
}: {
  total: number;
  correct: number;
  incorrect: number;
  label: string;
  className?: string;
}) {
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  return (
    <div
      role="img"
      aria-label={label}
      className={`flex h-2 w-full overflow-hidden rounded-full bg-surface-2 ${className}`}
    >
      <span className="h-full bg-ok-strong" style={{ width: `${pct(correct)}%` }} />
      <span
        className="h-full bg-bad"
        style={{
          width: `${pct(incorrect)}%`,
          backgroundImage:
            "repeating-linear-gradient(135deg, transparent 0 3px, rgb(255 255 255 / 0.35) 3px 5px)",
        }}
      />
    </div>
  );
}
