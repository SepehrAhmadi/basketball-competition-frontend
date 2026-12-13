<template>
  <div class="mt-2 px-3!">
    <!-- Top bar -->
    <div class="flex justify-between items-center gap-2 mb-3">
      <div class="flex items-center gap-2 text-gray-600 dark:text-gray-200">
        <icon-chart class="size-3.75" />
        <div class="text-[11px] font-medium">گزارشات و آمار</div>
      </div>

      <Button
        size="sm"
        variant="outline"
        class="relative bg-card"
        aria-label="فیلتر بازه گزارشات"
        @click="filterOpen = true"
      >
        <icon-filter class="size-4" />
        فیلتر بازه
        <span
          v-if="hasActiveFilter"
          class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
        />
      </Button>
    </div>

    <!-- Main Tabs -->
    <Tabs v-model="activeTab" dir="rtl" class="w-full">
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="players"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-user class="size-4" />
          برترین بازیکنان
        </TabsTrigger>
        <TabsTrigger
          value="teams"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-users class="size-4" />
          رتبه‌بندی تیم‌ها
        </TabsTrigger>
        <TabsTrigger
          value="records"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-4" />
          رکوردها
        </TabsTrigger>
      </TabsList>

      <ViewReportsSearchAccordion
        v-if="activeTab !== 'records'"
        :mode="activeTab"
        :scope="appliedScope"
        :player-metric="playerMetric"
        :team-metric="teamMetric"
        class="mt-3"
      />

      <TabsContent value="players" class="mt-3">
        <ViewReportsPlayersTab
          :metric="playerMetric"
          :items="playerLeaders"
          :meta="playerLeadersMeta"
          :loading="playerLeadersLoading"
          :reloading="playersPage === 1 && playerLeadersLoading"
          :initialized="playerLeadersInitialized"
          :has-active-filter="hasActiveFilter"
          @update:metric="onPlayerMetricChange"
          @load-more="loadMorePlayers"
          @clear-filters="clearFilters"
        />
      </TabsContent>

      <TabsContent value="teams" class="mt-3">
        <ViewReportsTeamsTab
          :metric="teamMetric"
          :items="teamLeaders"
          :meta="teamLeadersMeta"
          :loading="teamLeadersLoading"
          :reloading="teamsPage === 1 && teamLeadersLoading"
          :initialized="teamLeadersInitialized"
          :has-active-filter="hasActiveFilter"
          @update:metric="onTeamMetricChange"
          @load-more="loadMoreTeams"
          @clear-filters="clearFilters"
        />
      </TabsContent>

      <TabsContent value="records" class="mt-3">
        <ViewReportsRecordsTab
          :records="records"
          :loading="recordsLoading"
          :initialized="recordsInitialized"
          :has-active-filter="hasActiveFilter"
          @clear-filters="clearFilters"
        />
      </TabsContent>
    </Tabs>

    <ViewReportsFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedScope"
      @apply="applyScope"
    />
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ScopeFilterValue } from "~/store/publicProfile/state";
import { useReportsStore } from "~/store/reports";
import type {
  PublicPlayerLeaderMetric,
  PublicTeamLeaderMetric,
} from "~/store/reports/state";

type ReportTab = "players" | "teams" | "records";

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
