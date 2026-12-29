import { ref } from "vue";

export type CutoffAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface CutoffAdvisory {
  code: string;
  severity: CutoffAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export interface OrganizerCutoffItem {
  id: number;
  ageCategoryId: number;
  seasonId: number;
  minBirthDate: string | null;
  ageCategory: { id: number; name: string };
  season: { id: number; name: string };
  lock: CutoffAdvisory | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizerCutoffListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface AgeCategoryOption {
  value: number;
  label: string;
}

export interface OrganizerSeasonOption {
  value: number;
  label: string;
  isActive: boolean;
}

export interface CreateOrganizerCutoffPayload {
  ageCategoryId: number;
  seasonId: number;
  minBirthDate: string | null;
}

export interface UpdateOrganizerCutoffPayload {
  seasonId?: number;
  minBirthDate?: string | null;
}

export function useOrganizerCutoffsState() {
  const cutoffs = ref<OrganizerCutoffItem[]>([]);
  const meta = ref<OrganizerCutoffListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const cutoffDetail = ref<OrganizerCutoffItem | null>(null);
  const ageCategoryOptions = ref<AgeCategoryOption[]>([]);
  const seasonOptions = ref<OrganizerSeasonOption[]>([]);

  const loading = ref(false);
  const detailLoading = ref(false);
  const ageCategoriesLoading = ref(false);
  const seasonsLoading = ref(false);
  const submitting = ref(false);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);
  const ageCategoriesLoaded = ref(false);
  const seasonsLoaded = ref(false);

  return {
    cutoffs,
    meta,
    cutoffDetail,
    ageCategoryOptions,
    seasonOptions,
    loading,
    detailLoading,
    ageCategoriesLoading,
    seasonsLoading,
    submitting,
    deletingId,
    loaded,
    ageCategoriesLoaded,
    seasonsLoaded,
  };
}
