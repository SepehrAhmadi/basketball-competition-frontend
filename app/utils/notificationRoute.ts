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
  return null;
}
