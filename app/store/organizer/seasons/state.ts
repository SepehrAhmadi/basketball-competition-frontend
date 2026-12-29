import { ref } from "vue";

export type SeasonAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface SeasonAdvisory {
  code: string;
  severity: SeasonAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export type SeasonStatusFilter = "ACTIVE" | "INACTIVE";

export interface SeasonStatusOption {
  value: SeasonStatusFilter;
  label: string;
}

export interface OrganizerSeasonItem {
  id: number;
  organizerId: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  inUse?: boolean;
  deleteLock?: SeasonAdvisory | null;
  statusLock?: SeasonAdvisory | null;
}

export interface OrganizerSeasonListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateOrganizerSeasonPayload {
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export type UpdateOrganizerSeasonPayload =
  Partial<CreateOrganizerSeasonPayload>;

export const DEFAULT_SEASON_STATUS_OPTIONS: SeasonStatusOption[] = [
  { value: "ACTIVE", label: "فعال" },
  { value: "INACTIVE", label: "غیرفعال" },
];

export function useOrganizerSeasonsState() {
  const seasons = ref<OrganizerSeasonItem[]>([]);
  const meta = ref<OrganizerSeasonListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const seasonDetail = ref<OrganizerSeasonItem | null>(null);
  const statusOptions = ref<SeasonStatusOption[]>([
    ...DEFAULT_SEASON_STATUS_OPTIONS,
  ]);

  const loading = ref(false);
  const detailLoading = ref(false);
  const statusOptionsLoading = ref(false);
  const submitting = ref(false);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);
  const statusOptionsLoaded = ref(false);

  return {
    seasons,
    meta,
    seasonDetail,
    statusOptions,
    loading,
    detailLoading,
    statusOptionsLoading,
    submitting,
    deletingId,
    loaded,
    statusOptionsLoaded,
  };
}
