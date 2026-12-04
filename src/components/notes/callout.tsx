import {
  BookmarkSimpleIcon,
  InfoIcon,
  SealCheckIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CalloutKind } from "@/lib/markdown";

const STYLES: Record<
  CalloutKind,
  { label: string; icon: typeof InfoIcon; box: string; head: string }
> = {
  def: {
    label: "Определение",
    icon: BookmarkSimpleIcon,
    box: "border-accent/30 bg-accent-soft",
    head: "text-accent",
  },
  exam: {
    label: "Важно для экзамена",
    icon: SealCheckIcon,
    box: "border-info/30 bg-info-soft",
    head: "text-info",
  },
  trap: {
    label: "Частая ошибка",
    icon: WarningIcon,
    box: "border-warn-line bg-warn-soft",
    head: "text-warn",
  },
  note: {
    label: "Заметка",
    icon: InfoIcon,
    box: "border-line bg-surface-2",
    head: "text-ink-2",
  },
};

export function Callout({
  type,
  title,
  html,
}: {
  type: CalloutKind;
  title: string | null;
  html: string;
}) {
  const style = STYLES[type];
  const Icon = style.icon;
  return (
    <aside
      aria-label={style.label}
      className={`rounded-card border px-4 py-3.5 sm:px-5 sm:py-4 ${style.box}`}
    >
      <p className={`flex items-center gap-2 text-sm font-semibold ${style.head}`}>
        <Icon size={18} weight="bold" aria-hidden />
        <span>{style.label}</span>
      </p>
      {title ? <p className="mt-1.5 font-semibold text-ink">{title}</p> : null}
      <div className="prose-notes mt-1.5 text-base" dangerouslySetInnerHTML={{ __html: html }} />
    </aside>
  );
}
