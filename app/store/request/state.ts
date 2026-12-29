import { ref } from "vue";

export type MembershipRequestStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export type LeagueRegistrationDirection = "CLUB_REQUEST" | "ORGANIZER_INVITE";

export type LeagueRegistrationRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export type SentRequestType = "ALL" | "TEAM_INVITE" | "LEAGUE_REGISTRATION";

export type RequesterRole = "MANAGER" | "HEAD_COACH" | "COACH" | null;

export interface RequestAdvisory {
  code: string;
  severity: "INFO" | "WARNING" | "BLOCKER";
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export interface MembershipRequestItem {
  id: number;
  kind: "TEAM_INVITE";
  itemType?: "TEAM_INVITE";
  status: MembershipRequestStatus;
  role: "COACH" | "PLAYER";
  jerseyNumber: number | null;
  isHeadCoach: boolean;
  note: string | null;
  responseNote: string | null;
  expiresAt: string | null;
  remainingDays: number | null;
  respondedAt: string | null;
  resultingMemberId: number | null;
  createdAt: string;
  updatedAt: string;
  organization: {
    id: number;
    name: string;
    logoUrl: string | null;
  };
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    ageCategory: { id: number; name: string } | null;
  };
  targetUser: {
    id: number;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  requestedBy: {
    id: number;
    fullName: string;
    avatarUrl: string | null;
    role: RequesterRole;
  };
  respondedBy: {
    id: number;
    fullName: string;
  } | null;
  otherSeasonTeams: { id: number; name: string }[];
  advisories: RequestAdvisory[];
  can: {
    accept: boolean;
    reject: boolean;
    cancel: boolean;
  };
}

export interface LeagueRegistrationRequestItem {
  id: number;
  itemType: "LEAGUE_REGISTRATION";
  direction?: LeagueRegistrationDirection;
  status: LeagueRegistrationRequestStatus;
  note: string | null;
  responseNote: string | null;
  resultingLeagueTeamId: number | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  edition: {
    id: number;
    status: string;
    registrationMode: "OPEN" | "APPROVAL_REQUIRED";
    maxTeams: number | null;
    teamsCount?: number;
    remainingSlots?: number | null;
    series: {
      id: number;
      name: string;
      logoUrl: string | null;
      ageCategory?: { id: number; name: string } | null;
    } | null;
    season: { id: number; name: string } | null;
    ageCategory?: { id: number; name: string } | null;
  };
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    ageCategory?: { id: number; name: string } | null;
  };
  organization: {
    id: number;
    name: string;
    logoUrl: string | null;
  };
  requestedBy: {
    id: number;
    fullName: string;
    avatarUrl: string | null;
  } | null;
  reviewedBy: {
    id: number;
    fullName: string;
  } | null;
  issues?: RequestAdvisory[];
  acceptLock?: RequestAdvisory | null;
  can: {
    accept?: boolean;
    reject?: boolean;
    cancel: boolean;
  };
}

export interface OrganizerInviteRequestItem {
  id: number;
  itemType: "ORGANIZER_INVITE";
  status: MembershipRequestStatus;
  note: string | null;
  responseNote: string | null;
  expiresAt: string | null;
  remainingDays: number | null;
  respondedAt: string | null;
  resultingMemberId: number | null;
  createdAt: string;
  updatedAt: string;
  organizer: {
    id: number;
    name: string;
    slug: string;
    organizerType: string;
    verificationBadge: "NONE" | "VERIFIED" | "OFFICIAL";
    logoUrl: string | null;
  };
  roles: { id: number | null; name: string }[];
  targetUser: {
    id: number;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  invitedBy: {
    id: number;
    fullName: string;
    avatarUrl: string | null;
  };
  can: {
    accept: boolean;
    reject: boolean;
    cancel: boolean;
  };
}

export type SentRequestItem =
  | MembershipRequestItem
  | LeagueRegistrationRequestItem;

export type RequestFeedItem = SentRequestItem | OrganizerInviteRequestItem;

export function useRequestState() {
  const incomingItems = ref<RequestFeedItem[]>([]);
  const incomingTotal = ref(0);
  const incomingPage = ref(1);
  const incomingLoading = ref(false);
  const incomingLoadingMore = ref(false);
  const incomingPendingCount = ref(0);

  const orgIncomingItems = ref<LeagueRegistrationRequestItem[]>([]);
  const orgIncomingTotal = ref(0);
  const orgIncomingPage = ref(1);
  const orgIncomingLoading = ref(false);
  const orgIncomingLoadingMore = ref(false);
  const orgIncomingPendingCount = ref(0);

  const sentItems = ref<SentRequestItem[]>([]);
  const sentTotal = ref(0);
  const sentPage = ref(1);
  const sentLoading = ref(false);
  const sentLoadingMore = ref(false);

  const orgSentItems = ref<SentRequestItem[]>([]);
  const orgSentTotal = ref(0);
  const orgSentPage = ref(1);
  const orgSentLoading = ref(false);
  const orgSentLoadingMore = ref(false);

  const pageSize = ref(15);
  const actionLoadingId = ref<number | null>(null);
  const actionLoadingKey = ref<string | null>(null);
  const realtimeTick = ref(0);

  return {
    incomingItems,
    incomingTotal,
    incomingPage,
    incomingLoading,
    incomingLoadingMore,
    incomingPendingCount,
    orgIncomingItems,
    orgIncomingTotal,
    orgIncomingPage,
    orgIncomingLoading,
    orgIncomingLoadingMore,
    orgIncomingPendingCount,
    sentItems,
    sentTotal,
    sentPage,
    sentLoading,
    sentLoadingMore,
    orgSentItems,
    orgSentTotal,
    orgSentPage,
    orgSentLoading,
    orgSentLoadingMore,
    pageSize,
    actionLoadingId,
    actionLoadingKey,
    realtimeTick,
  };
}
