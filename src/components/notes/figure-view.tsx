import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import type { Figure } from "@/content/types";

/**
 * Рисунок из материалов. Чёрные линии на прозрачном фоне, поэтому подложка
 * всегда светлая, в том числе в тёмной теме.
 */
export function FigureView({
  figure,
  className = "",
  maxWidth = 640,
  zoomLink = true,
}: {
  figure: Figure;
  className?: string;
  maxWidth?: number;
  zoomLink?: boolean;
}) {
  const width = Math.min(figure.src.width, maxWidth);
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-card border border-line bg-figure-paper p-3 sm:p-4">
        <Image
          src={figure.src}
          alt={figure.alt}
          sizes={`(min-width: 768px) ${width}px, 100vw`}
          className="mx-auto h-auto w-full"
          style={{ maxWidth: width }}
        />
      </div>
      {figure.caption || zoomLink ? (
        <figcaption className="mt-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-sm text-ink-2">
          {figure.caption ? <span>{figure.caption}</span> : <span />}
          {zoomLink ? (
            <a
              href={figure.src.src}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline"
            >
              Открыть крупнее
              <ArrowSquareOutIcon size={14} aria-hidden />
              <span className="sr-only">(в новой вкладке)</span>
            </a>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
