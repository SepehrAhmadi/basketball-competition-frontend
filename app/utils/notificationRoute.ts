import type { UserNotificationItem } from "~/store/notification/state";

export function getNotificationRoute(
  item: UserNotificationItem,
): string | null {
  const routeMeta = item.metadata?.route;
  if (
    routeMeta === "/profile?tab=requests" ||
    item.entityType === "MEMBERSHIP_REQUEST" ||
    item.entityType === "ORGANIZER_MEMBER_INVITE"
  ) {
    return "/profile/requests";
  }
  if (
    item.entityType === "ORGANIZER_MEMBER" ||
    item.entityType === "ORGANIZER"
  ) {
    return "/panel/organizer/settings";
  }
  if (typeof routeMeta === "string" && routeMeta.startsWith("/")) {
    return routeMeta;
  }

  const seriesId = item.metadata?.seriesId;
  const editionId = item.metadata?.editionId;
  const leagueTeamId = item.metadata?.leagueTeamId;

  if (item.entityType === "LEAGUE_REGISTRATION_REQUEST") {
    if (item.action === "accept" && seriesId && editionId) {
      return `/profile/league/${seriesId}?editionId=${editionId}`;
    }
    if (seriesId && editionId) {
      return `/competitions/${seriesId}?editionId=${editionId}`;
    }
    return "/profile/requests?tab=sent&type=LEAGUE_REGISTRATION";
  }

  if (item.entityType === "LEAGUE_EDITION" || item.entityType === "LEAGUE_TEAM") {
    if (editionId && leagueTeamId) {
      return `/profile/league/${editionId}/team/${leagueTeamId}`;
    }
    if (seriesId && editionId) {
      return `/profile/league/${seriesId}?editionId=${editionId}`;
    }
    return "/profile/leagues";
  }

  return null;
}
