import { useCallback, useSyncExternalStore } from "react";

/**
 * true, если медиазапрос выполняется; обновляется при изменении размера окна.
 * На сервере всегда false. Пример: useMediaQuery("(min-width: 64rem)") — брейкпойнт lg.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
