const VALID_LEGACY_TABS = new Set([
  "games",
  "leagues",
  "organizations",
  "requests",
  "info",
]);

function detectPwaStandalone(): boolean {
  if (!import.meta.client) return false;
  const mq =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  const ios =
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return mq || ios;
}

export default defineNuxtRouteMiddleware((to) => {
  const isPwa = detectPwaStandalone();

  if (to.path === "/profile" || to.path === "/profile/") {
    const rawTab = to.query.tab;
    if (typeof rawTab === "string" && VALID_LEGACY_TABS.has(rawTab)) {
      return navigateTo(`/profile/${rawTab}`, { replace: true });
    }
    if (!isPwa) {
      return navigateTo("/panel", { replace: true });
    }
    to.meta.layout = "default";
    return;
  }

  to.meta.layout = isPwa ? "default" : "panel";
});
