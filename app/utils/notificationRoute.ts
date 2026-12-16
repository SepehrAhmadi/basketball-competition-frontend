import type { UserNotificationItem } from "~/store/notification/state";

export function getNotificationRoute(
  item: UserNotificationItem,
): string | null {
  const routeMeta = item.metadata?.route;
  if (
    routeMeta === "/profile?tab=requests" ||
    item.entityType === "MEMBERSHIP_REQUEST"
  ) {
    return "/profile/requests";
  }
  if (typeof routeMeta === "string" && routeMeta.startsWith("/")) {
    return routeMeta;
  }
  if (item.entityType === "LEAGUE_REGISTRATION_REQUEST") {
    return "/profile/requests?tab=sent&type=LEAGUE_REGISTRATION";
  }
  if (item.entityType === "LEAGUE_EDITION" || item.entityType === "LEAGUE_TEAM") {
    return "/profile/leagues";
  }
  return null;
}
