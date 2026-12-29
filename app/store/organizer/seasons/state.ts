import { ref } from "vue";

export type SeasonAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface SeasonAdvisory {
  code: string;
  severity: SeasonAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export type SeasonStatusFilter = "ACTIVE" | "INACTIVE";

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

export function useOrganizerSeasonsState() {
  const seasons = ref<OrganizerSeasonItem[]>([]);
  const meta = ref<OrganizerSeasonListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const seasonDetail = ref<OrganizerSeasonItem | null>(null);

  const loading = ref(false);
  const detailLoading = ref(false);
  const submitting = ref(false);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);

  return {
    seasons,
    meta,
    seasonDetail,
    loading,
    detailLoading,
    submitting,
    deletingId,
    loaded,
  };
}
