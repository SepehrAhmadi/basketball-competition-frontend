import { computed, ref, watch } from "vue";
import type { OrganizerLeagueEditionDropdownOption } from "~/store/dropdown/state";
import type { OrganizerLeagueEditionItem } from "~/store/organizer/leagues/state";
import type { useBracket } from "./useBracket";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGameActions } from "./useGameActions";
import type { useGameForm } from "./useGameForm";
import type { useGamesList } from "./useGamesList";
import type { useGroupsBoard } from "./useGroupsBoard";

export function useLeagueSelection(
  ctx: CompetitionContext,
  deps: {
    board: ReturnType<typeof useGroupsBoard>;
    games: ReturnType<typeof useGamesList>;
    gameForm: ReturnType<typeof useGameForm>;
    gameActions: ReturnType<typeof useGameActions>;
    bracket: ReturnType<typeof useBracket>;
  },
) {
  const { board, games, gameForm, gameActions, bracket } = deps;
  const {
    groupStore,
    gameStore,
    leaguesStore,
    dropdownStore,
    selectedLeagueId,
    league,
    pageState,
  } = ctx;

  const route = useRoute();
  const router = useRouter();

  let leagueSearchTimeout: ReturnType<typeof setTimeout> | null = null;
  let loadedLeagueId: number | null = null;
  let suppressRouteWatch = false;

  const searchTerm = ref("");

  const leagueLabel = (item: OrganizerLeagueEditionItem) =>
    `${item.series?.name ?? "—"} — ${item.season?.name ?? "—"} — ${item.ageCategory?.name ?? "—"}`;

  const leagueOptions = computed<OrganizerLeagueEditionDropdownOption[]>(() => {
    const list = [...dropdownStore.organizerLeagueEditionOptions];
    if (
      league.value &&
      selectedLeagueId.value === league.value.id &&
      !list.some((o) => o.value === league.value!.id)
    ) {
      list.unshift({
        value: league.value.id,
        label: leagueLabel(league.value),
        status: league.value.status,
        seasonId: league.value.season?.id,
        ageCategoryId: league.value.ageCategory?.id,
        seriesId: league.value.series?.id,
      });
    }
    return list;
  });

  const routeLeagueId = computed<number | null>(() => {
    const n = Number(route.query.leagueId);
    return Number.isInteger(n) && n > 0 ? n : null;
  });

  const clearSearchTimeout = () => {
    if (leagueSearchTimeout) {
      clearTimeout(leagueSearchTimeout);
      leagueSearchTimeout = null;
    }
  };

  const loadLeagueOptions = async () => {
    await dropdownStore.fetchOrganizerLeagueEditionOptions({
      page: 1,
      pageSize: 100,
    });
  };

  const onLeagueSearch = (text: string) => {
    searchTerm.value = text;
  };

  const onLeagueSelect = (id: number | null) => {
    clearSearchTimeout();
    searchTerm.value = "";

    const nextQuery: Record<string, string> = {};
    if (id) {
      nextQuery.leagueId = String(id);
      if (ctx.activeView.value) nextQuery.view = ctx.activeView.value;
    }
    void router.replace({ query: id ? nextQuery : {} });
  };

  const resetLocal = () => {
    league.value = null;
    groupStore.reset();
    board.resetBoard();
    gameActions.closeAll();
    gameStore.reset();
    dropdownStore.clearCompetitionDropdowns();
    games.resetGameFilters();
    games.resetGamePage();
    gameForm.closeFormSheet();
    bracket.resetBracketLocal();
    ctx.mutating.value = false;
    ctx.busyTeamId.value = null;
    ctx.isDragging.value = false;
  };

  const loadLeague = async (id: number | null): Promise<void> => {
    const token = ++ctx.loadToken.value;
    loadedLeagueId = id;
    selectedLeagueId.value = id;
    resetLocal();

    if (!id) {
      pageState.value = "idle";
      return;
    }

    pageState.value = "loading";

    const [lg, ok] = await Promise.all([
      leaguesStore.fetchLeagueById(id, { silent: true }),
      ctx.canGroups.value ? groupStore.fetchGroups(id) : Promise.resolve(true),
    ]);

    if (token !== ctx.loadToken.value) return;

    if (!lg || !ok) {
      pageState.value = "error";
      return;
    }

    league.value = lg;
    pageState.value = "ready";

    if (
      lg.format === "KNOCKOUT_ONLY" &&
      ctx.activeView.value === "groups" &&
      ctx.canBrackets.value
    ) {
      ctx.activeView.value = "bracket";
    }

    if (ctx.canGroups.value && ctx.isGroupedFormat.value) {
      await board.loadUnassigned();
    }
    if (ctx.activeView.value === "games" && ctx.canGames.value) {
      games.applyRouteGroupId();
      await Promise.all([games.loadGames(), games.loadFilterOptions()]);
    } else if (ctx.activeView.value === "bracket" && ctx.canBrackets.value) {
      await bracket.loadBracket();
    }
  };

  const onRefresh = async () => {
    const tasks: Promise<unknown>[] = [
      loadLeagueOptions(),
      board.refreshData(true),
    ];
    if (ctx.activeView.value === "games" && ctx.canGames.value) {
      tasks.push(games.loadGames(), games.loadFilterOptions());
    } else if (ctx.activeView.value === "bracket" && ctx.canBrackets.value) {
      tasks.push(bracket.refreshBracket(true));
    }
    await Promise.all(tasks);
  };

  const goEditStructure = () => {
    if (!league.value) return;
    void navigateTo(
      `/panel/organizer/leagues?editLeagueId=${league.value.id}&tab=format`,
    );
  };

  const resetForWorkspaceSwitch = async () => {
    clearSearchTimeout();
    searchTerm.value = "";
    loadedLeagueId = null;
    selectedLeagueId.value = null;
    resetLocal();
    pageState.value = "idle";

    if (route.query.leagueId || route.query.groupId) {
      suppressRouteWatch = true;
      const cleaned = { ...route.query };
      delete cleaned.leagueId;
      delete cleaned.groupId;
      await router.replace({ query: cleaned });
      suppressRouteWatch = false;
    }

    if (ctx.perms.value.competitionView) {
      await loadLeagueOptions();
    }
  };

  const init = () => {
    if (!ctx.perms.value.competitionView) return;
    void dropdownStore.fetchLeagueMetaDropdowns();
    if (ctx.canGames.value) {
      void dropdownStore.fetchGameStatusOptions();
    }
    void loadLeagueOptions();
    if (routeLeagueId.value) {
      void loadLeague(routeLeagueId.value);
    }
  };

  watch(routeLeagueId, (id) => {
    if (suppressRouteWatch || !ctx.perms.value.competitionView) return;
    if (id === loadedLeagueId) return;
    void loadLeague(id);
  });

  return {
    searchTerm,
    leagueOptions,
    loadLeagueOptions,
    onLeagueSearch,
    onLeagueSelect,
    resetLocal,
    loadLeague,
    onRefresh,
    goEditStructure,
    resetForWorkspaceSwitch,
    init,
    dispose: clearSearchTimeout,
  };
}
