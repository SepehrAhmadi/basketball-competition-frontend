export type LeagueEditionStatus =
  | "REGISTRATION"
  | "ACTIVE"
  | "FINISHED"
  | "INACTIVE";

export type LeagueSeriesLatestStatus =
  | "REGISTRATION"
  | "ACTIVE"
  | "FINISHED"
  | "NOT_HELD";

export const LEAGUE_STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: "در انتظار تایید ثبت‌نام",
  REGISTRATION: "در حال ثبت‌نام",
  ACTIVE: "در جریان",
  FINISHED: "تمام‌شده",
  NOT_HELD: "برگزار نشده",
  INACTIVE: "غیرفعال",
};

export const SERIES_STATUS_OPTIONS: Array<{
  value: LeagueSeriesLatestStatus;
  label: string;
}> = [
  { value: "REGISTRATION", label: "در حال ثبت‌نام" },
  { value: "ACTIVE", label: "در جریان" },
  { value: "FINISHED", label: "تمام‌شده" },
  { value: "NOT_HELD", label: "برگزار نشده" },
];

export const LEAGUE_FORMAT_LABELS: Record<string, string> = {
  GROUPS_KNOCKOUT: "گروهی + حذفی",
  SINGLE_GROUP_KNOCKOUT: "تک‌گروه + حذفی",
  KNOCKOUT_ONLY: "فقط حذفی",
};

export const GROUP_ROUND_TYPE_LABELS: Record<string, string> = {
  ONE_ROUND: "یک‌دوره (همه با همه)",
  DOUBLE_ROUND: "رفت و برگشت",
};

export const LEAGUE_ROLE_LABELS: Record<string, string> = {
  MANAGER: "مدیر",
  HEAD_COACH: "سرمربی",
  COACH: "مربی",
  PLAYER: "بازیکن",
};

export function useLeagueFormatters() {
  const getLeagueStatusLabel = (status: string | null | undefined): string => {
    if (!status) return "—";
    return LEAGUE_STATUS_LABELS[status] ?? status;
  };

  const getLeagueStatusClass = (status: string | null | undefined): string => {
    switch (status) {
      case "PENDING_APPROVAL":
        return "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
      case "REGISTRATION":
        return "bg-sport-accent/12 text-sport-accent ring-1 ring-inset ring-sport-accent/25 dark:bg-sport-accent/20 dark:text-orange-300 dark:ring-sport-accent/35";
      case "ACTIVE":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
      case "FINISHED":
        return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400";
      case "NOT_HELD":
        return "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300";
      default:
        return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400";
    }
  };

  const getLeagueFormatLabel = (format: string | null | undefined): string => {
    if (!format) return "—";
    return LEAGUE_FORMAT_LABELS[format] ?? format;
  };

  const getGroupRoundTypeLabel = (
    groupRoundType: string | null | undefined,
  ): string => {
    if (!groupRoundType) return "—";
    return GROUP_ROUND_TYPE_LABELS[groupRoundType] ?? groupRoundType;
  };

  const getLeagueRoleLabel = (role: string | null | undefined): string => {
    if (!role) return "—";
    return LEAGUE_ROLE_LABELS[role] ?? role;
  };

  return {
    getLeagueStatusLabel,
    getLeagueStatusClass,
    getLeagueFormatLabel,
    getGroupRoundTypeLabel,
    getLeagueRoleLabel,
    seriesStatusOptions: SERIES_STATUS_OPTIONS,
  };
}
