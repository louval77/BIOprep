type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "nav" | "wrap";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-medium transition-[background-color,color,border-color] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-surface-2",
  ghost: "text-ink-2 hover:bg-surface-2 hover:text-ink",
  danger: "border border-bad-line bg-surface text-bad hover:bg-bad-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-9 whitespace-nowrap px-3 text-sm",
  md: "h-11 whitespace-nowrap px-4 text-[0.9375rem]",
  lg: "h-12 whitespace-nowrap px-5 text-base",
  /** Компактная кнопка для узкой панели: на телефоне меньше боковые отступы */
  nav: "h-9 whitespace-nowrap px-2.5 text-sm sm:px-3",
  /** Длинная подпись: на узком экране переносится на вторую строку */
  wrap: "min-h-11 px-4 py-2 text-center text-[0.9375rem]",
};

/** Классы кнопки или ссылки, оформленной как кнопка. */
export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}
