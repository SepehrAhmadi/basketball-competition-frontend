import { ref } from "vue";

export type LeagueSeriesStatus = "ACTIVE" | "INACTIVE";
export type LeagueSeriesAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface LeagueSeriesAdvisory {
  code: string;
  severity: LeagueSeriesAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export interface OrganizerLeagueSeriesItem {
  id: number;
  name: string;
  logoUrl: string | null;
  ageCategory: { id: number; name: string };
  editionsCount: number;
  status: LeagueSeriesStatus;
  deleteLock: LeagueSeriesAdvisory | null;
  statusLock: LeagueSeriesAdvisory | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizerLeagueSeriesListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface AgeCategoryOption {
  value: number;
  label: string;
}

export interface LeagueSeriesStatusOption {
  value: LeagueSeriesStatus;
  label: string;
}

export const DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS: LeagueSeriesStatusOption[] =
  [
    { value: "ACTIVE", label: "فعال" },
    { value: "INACTIVE", label: "غیرفعال" },
  ];

export interface CreateOrganizerLeagueSeriesPayload {
  name: string;
  ageCategoryId: number;
  logo?: File | null;
}

export interface UpdateOrganizerLeagueSeriesPayload {
  name: string;
  logo?: File | null;
  removeLogo?: boolean;
}

export function useOrganizerLeagueSeriesState() {
  const seriesList = ref<OrganizerLeagueSeriesItem[]>([]);
  const meta = ref<OrganizerLeagueSeriesListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const seriesDetail = ref<OrganizerLeagueSeriesItem | null>(null);
  const ageCategoryOptions = ref<AgeCategoryOption[]>([]);
  const statusOptions = ref<LeagueSeriesStatusOption[]>([
    ...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS,
  ]);

  const loading = ref(false);
  const detailLoading = ref(false);
  const ageCategoriesLoading = ref(false);
  const statusOptionsLoading = ref(false);
  const submitting = ref(false);
  const togglingStatusId = ref<number | null>(null);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);
  const ageCategoriesLoaded = ref(false);
  const statusOptionsLoaded = ref(false);

  return {
    seriesList,
    meta,
    seriesDetail,
    ageCategoryOptions,
    statusOptions,
    loading,
    detailLoading,
    ageCategoriesLoading,
    statusOptionsLoading,
    submitting,
    togglingStatusId,
    deletingId,
    loaded,
    ageCategoriesLoaded,
    statusOptionsLoaded,
  };
}
