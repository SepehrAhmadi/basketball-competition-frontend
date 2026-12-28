<template>
  <div class="mt-2 px-3! lg:px-0!">
    <LazyViewReportsDesktopView
      v-if="isDesktop"
      :active-tab="activeTab"
      :applied-scope="appliedScope"
      :player-metric="playerMetric"
      :team-metric="teamMetric"
      :player-leaders="playerLeaders"
      :player-leaders-meta="playerLeadersMeta"
      :player-leaders-loading="playerLeadersLoading"
      :players-page="playersPage"
      :player-leaders-initialized="playerLeadersInitialized"
      :team-leaders="teamLeaders"
      :team-leaders-meta="teamLeadersMeta"
      :team-leaders-loading="teamLeadersLoading"
      :teams-page="teamsPage"
      :team-leaders-initialized="teamLeadersInitialized"
      :records="records"
      :records-loading="recordsLoading"
      :records-initialized="recordsInitialized"
      :has-active-filter="hasActiveFilter"
      @update:active-tab="activeTab = $event"
      @open-filter="filterOpen = true"
      @update:player-metric="onPlayerMetricChange"
      @update:team-metric="onTeamMetricChange"
      @load-more-players="loadMorePlayers"
      @load-more-teams="loadMoreTeams"
      @clear-filters="clearFilters"
    />

    <ViewReportsMobileView
      v-else
      :active-tab="activeTab"
      :applied-scope="appliedScope"
      :player-metric="playerMetric"
      :team-metric="teamMetric"
      :player-leaders="playerLeaders"
      :player-leaders-meta="playerLeadersMeta"
      :player-leaders-loading="playerLeadersLoading"
      :players-page="playersPage"
      :player-leaders-initialized="playerLeadersInitialized"
      :team-leaders="teamLeaders"
      :team-leaders-meta="teamLeadersMeta"
      :team-leaders-loading="teamLeadersLoading"
      :teams-page="teamsPage"
      :team-leaders-initialized="teamLeadersInitialized"
      :records="records"
      :records-loading="recordsLoading"
      :records-initialized="recordsInitialized"
      :has-active-filter="hasActiveFilter"
      @update:active-tab="activeTab = $event"
      @open-filter="filterOpen = true"
      @update:player-metric="onPlayerMetricChange"
      @update:team-metric="onTeamMetricChange"
      @load-more-players="loadMorePlayers"
      @load-more-teams="loadMoreTeams"
      @clear-filters="clearFilters"
    />

    <ViewReportsFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedScope"
      @apply="applyScope"
    />
  </div>
</template>

<script setup lang="ts">
import type { ScopeFilterValue } from "~/store/publicProfile/state";
import { useReportsStore } from "~/store/reports";
import type {
  PublicPlayerLeaderMetric,
  PublicTeamLeaderMetric,
} from "~/store/reports/state";

type ReportTab = "players" | "teams" | "records";

const { isDesktop } = useViewport();
const route = useRoute();
const router = useRouter();
const reportsStore = useReportsStore();

const {
  playerLeaders,
  playerLeadersMeta,
  playerLeadersLoading,
  playerLeadersInitialized,
  teamLeaders,
  teamLeadersMeta,
  teamLeadersLoading,
  teamLeadersInitialized,
  records,
  recordsLoading,
  recordsInitialized,
} = storeToRefs(reportsStore);

const resolveTab = (raw: unknown): ReportTab => {
  if (raw === "teams" || raw === "records") return raw;
  return "players";
};

const activeTab = ref<ReportTab>(resolveTab(route.query.tab));

watch(
  () => route.query.tab,
  (nextTab) => {
    activeTab.value = resolveTab(nextTab);
  },
);

const filterOpen = ref(false);
const appliedScope = ref<ScopeFilterValue>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
});

const playerMetric = ref<PublicPlayerLeaderMetric>("eff");
const teamMetric = ref<PublicTeamLeaderMetric>("winPct");
const playersPage = ref(1);
const teamsPage = ref(1);
const pageSize = 20;

const hasActiveFilter = computed(
  () =>
    appliedScope.value.seasonId !== null ||
    appliedScope.value.ageCategoryId !== null ||
    appliedScope.value.seriesId !== null ||
    appliedScope.value.editionId !== null,
);

const fetchPlayers = (append = false) => {
  if (!append) playersPage.value = 1;
  return reportsStore.getPlayerLeaders(
    {
      ...appliedScope.value,
      metric: playerMetric.value,
      minGames: 1,
      page: playersPage.value,
      pageSize,
    },
    append,
  );
};

const fetchTeams = (append = false) => {
  if (!append) teamsPage.value = 1;
  return reportsStore.getTeamLeaders(
    {
      ...appliedScope.value,
      metric: teamMetric.value,
      minGames: 1,
      page: teamsPage.value,
      pageSize,
    },
    append,
  );
};

const fetchRecords = () => reportsStore.getRecords(appliedScope.value);

const fetchActiveTab = () => {
  if (activeTab.value === "players") return fetchPlayers(false);
  if (activeTab.value === "teams") return fetchTeams(false);
  return fetchRecords();
};

watch(activeTab, (tab) => {
  if (route.query.tab !== tab) {
    router.replace({ query: { ...route.query, tab } });
  }
  if (tab === "players" && !playerLeadersInitialized.value) {
    fetchPlayers(false);
  } else if (tab === "teams" && !teamLeadersInitialized.value) {
    fetchTeams(false);
  } else if (tab === "records" && !recordsInitialized.value) {
    fetchRecords();
  }
});

const applyScope = (nextScope: ScopeFilterValue) => {
  appliedScope.value = { ...nextScope };
  filterOpen.value = false;
  reportsStore.invalidateTabs();
  playersPage.value = 1;
  teamsPage.value = 1;
  fetchActiveTab();
};

const clearFilters = () => {
  applyScope({
    seasonId: null,
    ageCategoryId: null,
    seriesId: null,
    editionId: null,
  });
};

const onPlayerMetricChange = (nextMetric: PublicPlayerLeaderMetric) => {
  if (playerMetric.value === nextMetric) return;
  playerMetric.value = nextMetric;
  fetchPlayers(false);
};

const onTeamMetricChange = (nextMetric: PublicTeamLeaderMetric) => {
  if (teamMetric.value === nextMetric) return;
  teamMetric.value = nextMetric;
  fetchTeams(false);
};

const loadMorePlayers = () => {
  if (
    playerLeadersLoading.value ||
    playerLeaders.value.length >= (playerLeadersMeta.value?.total ?? 0)
  ) {
    return;
  }
  playersPage.value += 1;
  fetchPlayers(true);
};

const loadMoreTeams = () => {
  if (
    teamLeadersLoading.value ||
    teamLeaders.value.length >= (teamLeadersMeta.value?.total ?? 0)
  ) {
    return;
  }
  teamsPage.value += 1;
  fetchTeams(true);
};

onMounted(() => {
  fetchActiveTab();
});

onBeforeUnmount(() => {
  reportsStore.resetReports();
});
</script>
