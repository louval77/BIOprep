/** Знак BIOprep: фрагмент планшета с лунками, одна лунка заполнена. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="text-accent">
        <circle cx="5.5" cy="5.5" r="3.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16.5" cy="5.5" r="3.75" fill="currentColor" />
        <circle cx="5.5" cy="16.5" r="3.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16.5" cy="16.5" r="3.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">BIOprep</span>
    </span>
  );
}
