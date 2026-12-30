import { ref } from "vue";
import type { LeagueEditionAdvisory } from "~/store/organizer/leagues/state";

export type RegistrationRequestAdvisory = LeagueEditionAdvisory;

export type RegistrationRequestDirection = "CLUB_REQUEST" | "ORGANIZER_INVITE";

export type RegistrationRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export interface RegistrationRequestMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface OrganizerRegistrationRequestItem {
  id: number;
  direction: RegistrationRequestDirection;
  status: RegistrationRequestStatus;
  note: string | null;
  responseNote: string | null;
  resultingLeagueTeamId: number | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  edition: {
    id: number;
    status?: string;
    maxTeams: number | null;
    teamsCount: number;
    remainingSlots: number | null;
    series?: { id: number; name: string; logoUrl?: string | null } | null;
    season?: { id: number; name: string } | null;
    ageCategory?: { id: number; name: string } | null;
  };
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    status: string;
    ageCategory: { id: number; name: string } | null;
  };
  organization: {
    id: number;
    name: string;
    logoUrl: string | null;
    status: string;
  };
  requestedBy: {
    id: number;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  reviewedBy: {
    id: number;
    fullName: string;
  } | null;
  activeMembersCount: number;
  eligiblePlayersCount: number;
  approveLock: RegistrationRequestAdvisory | null;
  rejectLock: RegistrationRequestAdvisory | null;
  cancelLock: RegistrationRequestAdvisory | null;
  issues: RegistrationRequestAdvisory[];
}

export function useOrganizerRegistrationRequestsState() {
  const list = ref<OrganizerRegistrationRequestItem[]>([]);
  const meta = ref<RegistrationRequestMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const loading = ref(false);

  const pendingCount = ref(0);
  const summaryLoading = ref(false);
  const summaryOrganizerId = ref<number | null>(null);

  const actionLoadingId = ref<number | null>(null);

  return {
    list,
    meta,
    loading,
    pendingCount,
    summaryLoading,
    summaryOrganizerId,
    actionLoadingId,
  };
}
