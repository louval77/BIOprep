import type { ReactNode } from "react";

export function DiagramFrame({
  caption,
  children,
  legend,
}: {
  caption?: string;
  children: ReactNode;
  legend?: ReactNode;
}) {
  return (
    <figure>
      <div className="relative overflow-x-auto rounded-card border border-line bg-surface p-3 text-ink sm:p-5">
        {children}
        {legend}
      </div>
      {caption ? <figcaption className="mt-2 text-sm text-ink-2">{caption}</figcaption> : null}
    </figure>
  );
}
