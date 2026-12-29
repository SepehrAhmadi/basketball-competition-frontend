import { ref } from "vue";
import type {
  LeagueEditionAdvisory,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

export type LeagueTeamAdvisory = LeagueEditionAdvisory;

export type LeagueInviteStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export type LeagueRegistrationDirection = "CLUB_REQUEST" | "ORGANIZER_INVITE";

export type TeamMemberRoleValue = "COACH" | "PLAYER";

export interface DropdownOption<T = number> {
  value: T;
  label: string;
}

export interface ListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface OrganizerLeagueTeamItem {
  id: number;
  status: string;
  createdAt?: string;
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    ageCategory?: { id: number; name: string } | null;
  };
  organization: {
    id: number;
    name: string;
  };
  membersCount: number;
  playersCount: number;
  teamStatus?: "ACTIVE" | "INACTIVE" | "DELETED";
  issues: LeagueTeamAdvisory[];
  unregisterLock: LeagueTeamAdvisory | null;
}

export interface OrganizerEligibleTeamItem {
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    ageCategory: { id: number; name: string } | null;
  };
  organization: {
    id: number;
    name: string;
  };
  activeRosterCount: number;
  alreadyRegistered: boolean;
  registrationStatus: "REGISTERED" | "PENDING" | "AVAILABLE";
  pendingRequestId: number | null;
  pendingDirection: LeagueRegistrationDirection | null;
  isManagedByCaller?: boolean;
  matchesAgeCategory: boolean;
  issues: LeagueTeamAdvisory[];
}

export interface OrganizerLeagueInviteItem {
  id: number;
  direction: LeagueRegistrationDirection;
  status: LeagueInviteStatus;
  note: string | null;
  responseNote: string | null;
  resultingLeagueTeamId: number | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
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
  cancelLock: LeagueTeamAdvisory | null;
  issues: LeagueTeamAdvisory[];
}

export interface RosterSnapshotMemberItem {
  id: number;
  teamMemberId: number | null;
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  role: TeamMemberRoleValue | string;
  jerseyNumber: number | null;
  isHeadCoach: boolean;
  phone: string | null;
  birthDate: string | null;
}

export interface RosterCandidateItem {
  leagueTeamMemberId: number | null;
  teamMemberId: number | null;
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  role: TeamMemberRoleValue | string;
  jerseyNumber: number | null;
  isHeadCoach: boolean;
  phone: string | null;
  birthDate: string | null;
  selected: boolean;
  eligible: boolean;
  ineligibility: LeagueTeamAdvisory | null;
}

export interface RegisterOrInviteResult {
  mode: "DIRECT" | "REQUEST";
  leagueTeam?: OrganizerLeagueTeamItem;
  request?: OrganizerLeagueInviteItem;
}

export const DEFAULT_TEAM_MEMBER_ROLE_OPTIONS: DropdownOption<TeamMemberRoleValue>[] =
  [
    { value: "PLAYER", label: "بازیکن" },
    { value: "COACH", label: "مربی" },
  ];

export function useOrganizerLeagueTeamsState() {
  const editionDetail = ref<OrganizerLeagueEditionItem | null>(null);
  const editionLoading = ref(false);
  const editionNotFound = ref(false);

  const leagueTeamList = ref<OrganizerLeagueTeamItem[]>([]);
  const leagueTeamMeta = ref<ListMeta>({ total: 0, page: 1, pageSize: 12 });
  const leagueTeamLoading = ref(false);
  const registerLock = ref<LeagueTeamAdvisory | null>(null);

  const sidebarTeamList = ref<OrganizerLeagueTeamItem[]>([]);
  const sidebarTotal = ref(0);
  const sidebarLoading = ref(false);

  const eligibleTeamList = ref<OrganizerEligibleTeamItem[]>([]);
  const eligibleTeamMeta = ref<ListMeta>({ total: 0, page: 1, pageSize: 12 });
  const eligibleLoading = ref(false);

  const inviteList = ref<OrganizerLeagueInviteItem[]>([]);
  const inviteMeta = ref<ListMeta>({ total: 0, page: 1, pageSize: 12 });
  const inviteLoading = ref(false);
  const pendingInvitesCount = ref(0);

  const rosterItems = ref<RosterCandidateItem[]>([]);
  const rosterMeta = ref<ListMeta>({ total: 0, page: 1, pageSize: 20 });
  const rosterLoading = ref(false);
  const rosterPlayersCount = ref(0);
  const rosterMinPlayers = ref<number | null>(null);
  const rosterMaxPlayers = ref<number | null>(null);
  const rosterIssues = ref<LeagueTeamAdvisory[]>([]);
  const rosterLock = ref<LeagueTeamAdvisory | null>(null);
  const addPlayersLock = ref<LeagueTeamAdvisory | null>(null);

  const organizationOptions = ref<DropdownOption<number>[]>([]);
  const teamMemberRoleOptions = ref<DropdownOption<TeamMemberRoleValue>[]>([
    ...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS,
  ]);
  const organizationsLoaded = ref(false);
  const rolesLoaded = ref(false);

  const addingTeamId = ref<number | null>(null);
  const removingLeagueTeamId = ref<number | null>(null);
  const cancelingInviteId = ref<number | null>(null);
  const togglingMemberKey = ref<number | null>(null);

  return {
    editionDetail,
    editionLoading,
    editionNotFound,
    leagueTeamList,
    leagueTeamMeta,
    leagueTeamLoading,
    registerLock,
    sidebarTeamList,
    sidebarTotal,
    sidebarLoading,
    eligibleTeamList,
    eligibleTeamMeta,
    eligibleLoading,
    inviteList,
    inviteMeta,
    inviteLoading,
    pendingInvitesCount,
    rosterItems,
    rosterMeta,
    rosterLoading,
    rosterPlayersCount,
    rosterMinPlayers,
    rosterMaxPlayers,
    rosterIssues,
    rosterLock,
    addPlayersLock,
    organizationOptions,
    teamMemberRoleOptions,
    organizationsLoaded,
    rolesLoaded,
    addingTeamId,
    removingLeagueTeamId,
    cancelingInviteId,
    togglingMemberKey,
  };
}
