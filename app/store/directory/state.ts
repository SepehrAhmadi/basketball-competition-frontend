import { ref } from "vue";

export interface DirectoryOrganizationCard {
  entityType: "ORGANIZATION";
  id: number;
  name: string;
  logoUrl: string | null;
  city: string | null;
  activeTeamsCount: number;
}

export interface DirectoryTeamCard {
  entityType: "TEAM";
  id: number;
  name: string;
  logoUrl: string | null;
  organization: { id: number; name: string };
  ageCategory: { id: number; name: string } | null;
}

export type DirectoryCard = DirectoryOrganizationCard | DirectoryTeamCard;

export type DirectoryMode = "all" | "organization" | "team";

export interface DirectoryQuery {
  q?: string | null;
  type?: DirectoryMode | null;
  ageCategoryId?: number | null;
  page?: number;
  pageSize?: number;
}

export interface DirectoryMeta {
  total: number;
  page: number;
  pageSize: number;
}

export function useDirectoryState() {
  const items = ref<DirectoryCard[]>([]);
  const mode = ref<DirectoryMode>("organization");
  const meta = ref<DirectoryMeta | null>(null);
  const loading = ref(false);
  const initialized = ref(false);

  return {
    items,
    mode,
    meta,
    loading,
    initialized,
  };
}
