import { useMediaQuery } from "@vueuse/core";

export const DESKTOP_BREAKPOINT_QUERY = "(min-width: 1024px)";

/**
 * Shared viewport and PWA display-mode helper.
 * SSR-safe: defaults to mobile (`isDesktop = false`) until client hydration
 * so mobile/PWA never flashes desktop-only chrome.
 */
export function useViewport() {
  const isDesktopQuery = useMediaQuery(DESKTOP_BREAKPOINT_QUERY, {
    ssrWidth: 390,
  });
  const isStandaloneQuery = useMediaQuery("(display-mode: standalone)");

  const isDesktop = computed(() => isDesktopQuery.value);
  const isMobile = computed(() => !isDesktopQuery.value);
  const isPwaStandalone = computed(() => {
    if (import.meta.server) return false;
    const iosStandalone =
      typeof navigator !== "undefined" &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return isStandaloneQuery.value || iosStandalone;
  });

  return {
    isDesktop,
    isMobile,
    isPwaStandalone,
  };
}
