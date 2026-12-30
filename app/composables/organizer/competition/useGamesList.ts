import { computed, reactive, ref } from "vue";
import type { OrganizerGamesQueryParams } from "~/store/organizer/games/state";
import type { GameFilterState } from "./types";
import type { CompetitionContext } from "./useCompetitionContext";

const defaultFilters = (): GameFilterState => ({
  search: "",
  stage: null,
  groupId: null,
  status: null,
  leagueTeamId: null,
  dateFrom: "",
  dateTo: "",
  resultPending: false,
});

export function useGamesList(ctx: CompetitionContext) {
  const { selectedLeagueId, canGames, gameStore, dropdownStore, handlerStore } =
    ctx;
  const route = useRoute();
  const router = useRouter();

  const gameFilters = reactive<GameFilterState>(defaultFilters());
  const gamePage = ref<number>(1);
  const gamePageSize = ref<number>(12);
  const gameTotal = computed(() => gameStore.gameListMeta?.total ?? 0);

  let lastGamesKey = `${gamePage.value}:${gamePageSize.value}`;
  let gameSearchTimeout: ReturnType<typeof setTimeout> | null = null;

  const activeAdvancedFilterCount = computed(() => {
    let count = 0;
    if (gameFilters.stage) count += 1;
    if (gameFilters.leagueTeamId) count += 1;
    if (gameFilters.dateFrom || gameFilters.dateTo) count += 1;
    return count;
  });

  const hasActiveFilters = computed(() =>
    Boolean(
      gameFilters.search.trim() ||
        gameFilters.stage ||
        gameFilters.groupId ||
        gameFilters.status ||
        gameFilters.leagueTeamId ||
        gameFilters.dateFrom ||
        gameFilters.dateTo ||
        gameFilters.resultPending,
    ),
  );

  const clearSearchTimeout = () => {
    if (gameSearchTimeout) {
      clearTimeout(gameSearchTimeout);
      gameSearchTimeout = null;
    }
  };

  const loadGames = () => {
    const id = selectedLeagueId.value;
    if (!id || !canGames.value) return Promise.resolve(false);
    lastGamesKey = `${gamePage.value}:${gamePageSize.value}`;

    const params: OrganizerGamesQueryParams = {
      page: gamePage.value,
      pageSize: gamePageSize.value,
    };
    const trimmedSearch = gameFilters.search.trim();
    if (trimmedSearch) params.search = trimmedSearch;
    if (gameFilters.stage) params.stage = gameFilters.stage;
    if (gameFilters.groupId) params.groupId = gameFilters.groupId;
    if (gameFilters.status) params.status = gameFilters.status;
    if (gameFilters.leagueTeamId)
      params.leagueTeamId = gameFilters.leagueTeamId;
    if (gameFilters.dateFrom) params.dateFrom = gameFilters.dateFrom;
    if (gameFilters.dateTo) params.dateTo = gameFilters.dateTo;
    if (gameFilters.resultPending) params.resultPending = "true";

    return gameStore.fetchGames(id, params);
  };

  const onGamesOptionsChange = (options: {
    page: number;
    itemsPerPage: number;
  }) => {
    const key = `${options.page}:${options.itemsPerPage}`;
    if (key === lastGamesKey) return;
    gamePage.value = options.page;
    gamePageSize.value = options.itemsPerPage;
    void loadGames();
  };

  const onGameFilterChange = () => {
    gamePage.value = 1;
    void loadGames();
  };

  const onGameSearchChange = () => {
    clearSearchTimeout();
    gameSearchTimeout = setTimeout(() => {
      onGameFilterChange();
    }, 300);
  };

  const onGameGroupFilterChange = async () => {
    const id = selectedLeagueId.value;
    if (!id) {
      onGameFilterChange();
      return;
    }
    await dropdownStore.fetchOrganizerLeagueTeamOptions(
      id,
      gameFilters.groupId,
    );
    const stillValid = dropdownStore.organizerLeagueTeamOptions.some(
      (t) => t.value === gameFilters.leagueTeamId,
    );
    if (!stillValid && gameFilters.leagueTeamId !== null) {
      gameFilters.leagueTeamId = null;
    }
    onGameFilterChange();
  };

  const onGameDateChange = () => {
    if (
      gameFilters.dateFrom &&
      gameFilters.dateTo &&
      gameFilters.dateFrom > gameFilters.dateTo
    ) {
      handlerStore.setError("تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.");
      return;
    }
    onGameFilterChange();
  };

  const resetGameFilters = () => {
    clearSearchTimeout();
    Object.assign(gameFilters, defaultFilters());
  };

  const clearAllFiltersAndReload = async () => {
    resetGameFilters();
    gamePage.value = 1;
    if (route.query.groupId) {
      const nextQuery = { ...route.query };
      delete nextQuery.groupId;
      void router.replace({ query: nextQuery });
    }
    const id = selectedLeagueId.value;
    if (id && canGames.value) {
      await Promise.all([
        dropdownStore.fetchOrganizerLeagueTeamOptions(id, null),
        loadGames(),
      ]);
    }
  };

  const resetGamePage = () => {
    gamePage.value = 1;
    lastGamesKey = `${gamePage.value}:${gamePageSize.value}`;
  };

  const loadFilterOptions = () => {
    const id = selectedLeagueId.value;
    if (!id || !canGames.value) return Promise.resolve();
    return Promise.all([
      dropdownStore.fetchOrganizerLeagueGroupOptions(id),
      dropdownStore.fetchOrganizerLeagueTeamOptions(id, gameFilters.groupId),
    ]);
  };

  const applyRouteGroupId = () => {
    const n = Number(route.query.groupId);
    if (Number.isInteger(n) && n > 0) {
      gameFilters.groupId = n;
    }
  };

  const openForGroup = (groupId: number) => {
    if (!canGames.value) return;
    resetGameFilters();
    gameFilters.groupId = groupId;
    gamePage.value = 1;

    const nextQuery: Record<string, string> = {};
    if (selectedLeagueId.value) {
      nextQuery.leagueId = String(selectedLeagueId.value);
    }
    nextQuery.view = "games";
    nextQuery.groupId = String(groupId);
    void router.replace({ query: nextQuery });

    if (ctx.activeView.value === "games") {
      void loadGames();
      const id = selectedLeagueId.value;
      if (id) {
        void dropdownStore.fetchOrganizerLeagueTeamOptions(id, groupId);
      }
    } else {
      ctx.activeView.value = "games";
    }
  };

  return {
    gameFilters,
    gamePage,
    gamePageSize,
    gameTotal,
    activeAdvancedFilterCount,
    hasActiveFilters,
    loadGames,
    onGamesOptionsChange,
    onGameFilterChange,
    onGameSearchChange,
    onGameGroupFilterChange,
    onGameDateChange,
    resetGameFilters,
    clearAllFiltersAndReload,
    resetGamePage,
    loadFilterOptions,
    applyRouteGroupId,
    openForGroup,
    dispose: clearSearchTimeout,
  };
}
