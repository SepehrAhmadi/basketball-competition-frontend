import { computed, inject, provide, ref } from "vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerBracketsStore } from "~/store/organizer/brackets";
import { useOrganizerGamesStore } from "~/store/organizer/games";
import { useOrganizerGroupsStore } from "~/store/organizer/groups";
import { useOrganizerLeaguesStore } from "~/store/organizer/leagues";
import type { OrganizerLeagueEditionItem } from "~/store/organizer/leagues/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type { CompetitionView, PageState } from "./types";

export function createCompetitionContext() {
  const groupStore = useOrganizerGroupsStore();
  const gameStore = useOrganizerGamesStore();
  const bracketStore = useOrganizerBracketsStore();
  const leaguesStore = useOrganizerLeaguesStore();
  const dropdownStore = useDropdownStore();
  const handlerStore = useHandlerStore();
  const workspaceStore = useOrganizerWorkspaceStore();
  const route = useRoute();
  const { hasPermission, isSuspended } = useOrganizerPermission();

  const selectedLeagueId = ref<number | null>(null);
  const league = ref<OrganizerLeagueEditionItem | null>(null);
  const pageState = ref<PageState>("idle");
  const mutating = ref(false);
  const busyTeamId = ref<number | null>(null);
  const isDragging = ref(false);
  const loadToken = ref(0);

  const perms = computed(() => ({
    competitionView: hasPermission("competition.view"),
    groupsView: hasPermission("groups.view"),
    groupsCreate: hasPermission("groups.create"),
    groupsUpdate: hasPermission("groups.update"),
    groupsDelete: hasPermission("groups.delete"),
    gamesView: hasPermission("games.view"),
    gamesCreate: hasPermission("games.create"),
    gamesUpdate: hasPermission("games.update"),
    gamesResult: hasPermission("games.result"),
    gamesDelete: hasPermission("games.delete"),
    bracketsView: hasPermission("brackets.view"),
    bracketsCreate: hasPermission("brackets.create"),
    bracketsUpdate: hasPermission("brackets.update"),
    bracketsDelete: hasPermission("brackets.delete"),
    leaguesUpdate: hasPermission("leagues.update"),
    leagueTeamsView: hasPermission("league-teams.view"),
  }));

  const resolveInitialView = (): CompetitionView => {
    const q = route.query.view;
    if (q === "bracket" && perms.value.bracketsView) return "bracket";
    if (q === "games" && perms.value.gamesView) return "games";
    if (q === "groups" && perms.value.groupsView) return "groups";
    if (perms.value.groupsView) return "groups";
    if (perms.value.bracketsView) return "bracket";
    return "games";
  };

  const activeView = ref<CompetitionView>(resolveInitialView());

  const canGroups = computed(() => perms.value.groupsView);
  const canGames = computed(() => perms.value.gamesView);
  const canBrackets = computed(() => perms.value.bracketsView);
  const hasMultipleViews = computed(
    () =>
      [canGroups.value, canGames.value, canBrackets.value].filter(Boolean)
        .length >= 2,
  );

  const format = computed<string | null>(
    () => league.value?.format ?? groupStore.groupLeague?.format ?? null,
  );
  const defaultQualifiers = computed<number | null>(
    () =>
      league.value?.defaultQualifiersPerGroup ??
      groupStore.groupLeague?.defaultQualifiersPerGroup ??
      null,
  );
  const isGroupedFormat = computed(
    () =>
      format.value === "GROUPS_KNOCKOUT" ||
      format.value === "SINGLE_GROUP_KNOCKOUT",
  );
  const isSingleGroup = computed(
    () => format.value === "SINGLE_GROUP_KNOCKOUT",
  );

  const canManage = computed(
    () =>
      !isSuspended.value &&
      perms.value.groupsUpdate &&
      groupStore.groupLock === null &&
      isGroupedFormat.value,
  );
  const canEdit = computed(() => canManage.value && !mutating.value);

  const formatLabel = computed(
    () =>
      dropdownStore.leagueFormatOptions.find((f) => f.value === format.value)
        ?.label ??
      format.value ??
      "—",
  );
  const roundTypeLabel = computed(
    () =>
      dropdownStore.groupRoundTypeOptions.find(
        (r) => r.value === league.value?.groupRoundType,
      )?.label ??
      league.value?.groupRoundType ??
      "—",
  );
  const qualifiersLabel = computed(() =>
    isSingleGroup.value ? "تعداد کل صعودکننده‌ها" : "تعداد صعودکننده هر گروه",
  );
  const qualifiersPlaceholder = computed(() => {
    const d = defaultQualifiers.value;
    return d != null ? `خالی = پیش‌فرض لیگ (${d})` : "";
  });
  const minBirthDate = computed<string | null>(
    () => league.value?.minBirthDate ?? null,
  );

  const groupCount = computed(() => groupStore.groupList.length);
  const assignedCount = computed(() =>
    groupStore.groupList.reduce((sum, g) => sum + (g.teamsCount ?? 0), 0),
  );
  const totalQualifiers = computed<number | string>(() => {
    if (groupStore.groupList.length === 0) return 0;
    if (groupStore.groupList.some((g) => g.qualifiers == null)) return "—";
    return groupStore.groupList.reduce(
      (sum, g) => sum + (g.qualifiers ?? 0),
      0,
    );
  });
  const noRegisteredTeams = computed(
    () => (league.value?.teamsCount ?? 0) === 0 && assignedCount.value === 0,
  );

  const summary = computed(() => ({
    groupCount: groupCount.value,
    assignedCount: assignedCount.value,
    totalQualifiers: totalQualifiers.value,
    noRegisteredTeams: noRegisteredTeams.value,
  }));

  const isRowDraggable = (team: { teamStatus?: string }) =>
    canEdit.value && team.teamStatus !== "DELETED";

  return {
    selectedLeagueId,
    league,
    pageState,
    activeView,
    mutating,
    busyTeamId,
    isDragging,
    loadToken,
    groupStore,
    gameStore,
    bracketStore,
    leaguesStore,
    dropdownStore,
    handlerStore,
    workspaceStore,
    isSuspended,
    perms,
    canGroups,
    canGames,
    canBrackets,
    hasMultipleViews,
    format,
    defaultQualifiers,
    isGroupedFormat,
    isSingleGroup,
    canManage,
    canEdit,
    formatLabel,
    roundTypeLabel,
    qualifiersLabel,
    qualifiersPlaceholder,
    minBirthDate,
    groupCount,
    assignedCount,
    totalQualifiers,
    noRegisteredTeams,
    summary,
    isRowDraggable,
  };
}

export type CompetitionContext = ReturnType<typeof createCompetitionContext>;

export const COMPETITION_KEY = Symbol("organizerCompetition");

export function provideCompetition(api: unknown) {
  provide(COMPETITION_KEY, api);
}

export function useCompetition<T = any>(): T {
  const api = inject<T | undefined>(COMPETITION_KEY, undefined);
  if (!api) {
    throw new Error("Competition context is not provided");
  }
  return api;
}
