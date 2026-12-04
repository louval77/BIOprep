"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { NAV_ITEMS } from "./nav-items";
import { getPracticeContext, subscribePracticeContext } from "./practice-context";

/** Пункты навигации с активным состоянием и «умной» ссылкой на конспект. */
export function useNav() {
  const pathname = usePathname();
  const context = useSyncExternalStore(
    subscribePracticeContext,
    getPracticeContext,
    () => null,
  );
  const inPractice = pathname.startsWith("/practice");
  return NAV_ITEMS.map((item) => {
    const active = item.prefix
      ? pathname === item.href || pathname.startsWith(`${item.href}/`)
      : pathname === item.href;
    let href = item.href;
    if (item.href === "/notes" && inPractice && context) {
      href = `/notes/${context.topic}#${context.sub}`;
    }
    return { ...item, href, active };
  });
}
