import { ref } from "vue";
import type {
  OrganizerEntityKind,
  OrganizerMemberStatus,
  OrganizerRoleSummary,
  OrganizerType,
  OrganizerVerificationBadge,
} from "~/store/organizer/workspace/state";

export type { OrganizerMemberStatus };

export type OrganizerMemberInviteStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELED"
  | "EXPIRED";

export interface OrganizerMemberItem {
  id: number;
  organizerId: number;
  isOwner: boolean;
  status: OrganizerMemberStatus;
  user: {
    id: number;
    fullName: string;
    phone: string;
    avatarUrl: string | null;
    status: string;
  };
  roles: OrganizerRoleSummary[];
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerMemberInviteItem {
  itemType: "ORGANIZER_INVITE";
  id: number;
  status: OrganizerMemberInviteStatus;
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
    organizerType: OrganizerType;
    entityKind?: OrganizerEntityKind;
    verificationBadge: OrganizerVerificationBadge;
    logoUrl: string | null;
  };
  roles: { id: number | null; name: string }[];
  targetUser: {
    id: number;
    fullName: string;
    phone: string;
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

export interface ListOrganizerMembersParams {
  page?: number;
  pageSize?: number;
  status?: OrganizerMemberStatus;
  roleId?: number;
  search?: string;
  organizerId?: number;
}

export interface ListOrganizerInvitesParams {
  page?: number;
  pageSize?: number;
  status?: OrganizerMemberInviteStatus;
  search?: string;
  organizerId?: number;
}

export interface CreateOrganizerInvitePayload {
  phone: string;
  roleIds: number[];
  note?: string;
}

export interface TransferOwnershipResult {
  newOwner: OrganizerMemberItem;
  previousOwner: OrganizerMemberItem;
}

export function useOrganizerMembersState() {
  const members = ref<OrganizerMemberItem[]>([]);
  const membersTotal = ref(0);
  const membersPage = ref(1);
  const membersPageSize = ref(12);
  const membersLoading = ref(false);

  const invites = ref<OrganizerMemberInviteItem[]>([]);
  const invitesTotal = ref(0);
  const invitesPage = ref(1);
  const invitesPageSize = ref(12);
  const invitesLoading = ref(false);

  const submitting = ref(false);
  const actionMemberId = ref<number | null>(null);
  const actionInviteId = ref<number | null>(null);

  return {
    members,
    membersTotal,
    membersPage,
    membersPageSize,
    membersLoading,
    invites,
    invitesTotal,
    invitesPage,
    invitesPageSize,
    invitesLoading,
    submitting,
    actionMemberId,
    actionInviteId,
  };
}
