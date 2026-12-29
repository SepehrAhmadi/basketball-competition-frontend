import { ref } from "vue";

export type OrganizerType =
  | "FEDERATION"
  | "REGIONAL_BOARD"
  | "CLUB_ACADEMY"
  | "INDEPENDENT";

export type OrganizerEntityKind = "LEGAL_ENTITY" | "INDIVIDUAL";

export type OrganizerVerificationBadge = "NONE" | "VERIFIED" | "OFFICIAL";

export type OrganizerStatus = "ACTIVE" | "SUSPENDED";

export type OrganizerMemberStatus = "ACTIVE" | "SUSPENDED";

export interface OrganizerRoleSummary {
  id: number;
  name: string;
}

export interface OrganizerMembership {
  id: number;
  isOwner: boolean;
  status?: OrganizerMemberStatus;
  roles: OrganizerRoleSummary[];
  permissions: string[];
  createdAt?: string;
}

export interface OrganizerBase {
  id: number;
  name: string;
  slug: string;
  organizerType: OrganizerType;
  entityKind: OrganizerEntityKind;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  province: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  verificationBadge: OrganizerVerificationBadge;
  autoApproveLeagues: boolean;
  status: OrganizerStatus;
  createdByUserId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerWorkspaceItem extends OrganizerBase {
  membership: OrganizerMembership;
}

export interface OrganizerProfile extends OrganizerBase {
  membership: OrganizerMembership;
}

export interface CheckSlugResult {
  slug: string;
  available: boolean;
  reason: "INVALID_FORMAT" | "RESERVED" | "TAKEN" | null;
}

export interface OrganizerDropdownOption<T extends string = string> {
  value: T;
  label: string;
}

export const MAX_OWNED_ORGANIZERS = 5;

export function useOrganizerWorkspaceState() {
  const workspaces = ref<OrganizerWorkspaceItem[]>([]);
  const activeOrganizerId = useState<number | null>(
    "active-organizer-id",
    () => null,
  );
  const currentProfile = ref<OrganizerProfile | null>(null);
  const loading = ref<boolean>(false);
  const profileLoading = ref<boolean>(false);
  const submitting = ref<boolean>(false);
  const loaded = ref<boolean>(false);
  const organizerTypes = ref<OrganizerDropdownOption<OrganizerType>[]>([]);
  const entityKinds = ref<OrganizerDropdownOption<OrganizerEntityKind>[]>([]);
  const dropdownsLoaded = ref<boolean>(false);

  return {
    workspaces,
    activeOrganizerId,
    currentProfile,
    loading,
    profileLoading,
    submitting,
    loaded,
    organizerTypes,
    entityKinds,
    dropdownsLoaded,
  };
}
