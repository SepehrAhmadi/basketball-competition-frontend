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

  const loading = ref(false);
  const detailLoading = ref(false);
  const submitting = ref(false);
  const togglingStatusId = ref<number | null>(null);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);

  return {
    seriesList,
    meta,
    seriesDetail,
    loading,
    detailLoading,
    submitting,
    togglingStatusId,
    deletingId,
    loaded,
  };
}
