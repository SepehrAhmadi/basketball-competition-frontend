<template>
  <div class="mt-2 px-3! lg:px-0!">
    <!-- Top bar -->
    <div class="flex items-center justify-between gap-2 mb-3">
      <Button
        variant="outline"
        size="sm"
        class="rounded-full gap-1.5 text-[11px] h-8 px-3 bg-card"
        aria-label="بازگشت به صفحه قبلی"
        @click="handleBack"
      >
        <icon-arrow-right class="w-3.5 h-3.5" />
        <span>بازگشت</span>
      </Button>
    </div>

    <!-- Loading skeleton -->
    <div
      v-if="teamLoading && !team"
      class="flex flex-col gap-3"
      aria-hidden="true"
    >
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-3">
        <CardContent class="px-5 flex flex-col gap-3.5">
          <div class="flex items-center gap-3">
            <Skeleton class="w-16 h-16 rounded-full shrink-0" />
            <div class="flex flex-col gap-1.5 flex-1">
              <div class="flex items-center gap-2">
                <Skeleton class="h-4.5 w-36 rounded-md" />
                <Skeleton class="h-4 w-12 rounded-full" />
              </div>
              <Skeleton class="h-3 w-24 rounded-md" />
            </div>
          </div>

          <div
            class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 px-3 py-2 flex items-center justify-between gap-2"
          >
            <div class="flex items-center gap-2.5">
              <Skeleton class="w-8 h-8 rounded-full shrink-0" />
              <div class="flex flex-col gap-1">
                <Skeleton class="h-3.5 w-28 rounded-md" />
                <Skeleton class="h-2.5 w-14 rounded-md" />
              </div>
            </div>
            <Skeleton class="size-4 rounded-md shrink-0" />
          </div>

          <div class="flex items-center justify-between gap-2 pt-0.5">
            <Skeleton class="h-3 w-14 rounded-md" />
            <div class="flex items-center gap-1">
              <Skeleton
                v-for="n in 5"
                :key="`team-form-skel-${n}`"
                class="h-4 w-8 rounded-full"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 grid grid-cols-3 gap-1 shadow-xs"
      >
        <Skeleton class="h-full w-full rounded-full" />
        <div class="flex items-center justify-center">
          <Skeleton class="h-3.5 w-12 rounded-md" />
        </div>
        <div class="flex items-center justify-center">
          <Skeleton class="h-3.5 w-12 rounded-md" />
        </div>
      </div>

      <div class="flex justify-end">
        <Skeleton class="h-8 w-24 rounded-md" />
      </div>

      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <Skeleton class="h-4 w-24 rounded-md" />
          <div class="grid grid-cols-4 gap-2">
            <Skeleton
              v-for="n in 4"
              :key="`team-init-skel-${n}`"
              class="h-14 rounded-2xl"
            />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <Skeleton class="h-11 rounded-2xl" />
            <Skeleton class="h-11 rounded-2xl" />
          </div>
        </CardContent>
      </Card>

      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <div class="flex justify-between items-center">
            <Skeleton class="h-4 w-28 rounded-md" />
            <Skeleton class="h-3 w-24 rounded-md" />
          </div>
          <div class="grid grid-cols-4 gap-2">
            <Skeleton
              v-for="n in 4"
              :key="`team-init-box-skel-${n}`"
              class="h-14 rounded-2xl"
            />
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Not found -->
    <Card
      v-else-if="teamNotFound || (!teamLoading && !team)"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
          تیم مورد نظر یافت نشد
        </div>
        <Button size="sm" variant="outline" as-child>
          <NuxtLink to="/directory">بازگشت به باشگاه‌ها و تیم‌ها</NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <!-- Main content -->
    <div
      v-else-if="team"
      class="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start"
    >
      <div class="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-3 min-w-0">
        <ViewPublicTeamHeaderCard :team="team" />

        <!-- Desktop: Team charts right beneath team card -->
        <div
          v-if="teamStats && teamStats.summary.gamesPlayed > 0"
          class="hidden lg:flex lg:flex-col lg:gap-3"
        >
          <ViewPublicTeamWinLossDonutChart :summary="teamStats.summary" />

          <ViewPublicTeamScoringTrendAreaChart
            v-if="teamRecentResults.length >= 2"
            :team-id="team.id"
            :games="teamRecentResults"
          />
        </div>
      </div>

      <div class="lg:col-span-8 min-w-0">
        <Tabs v-model="activeTab" dir="rtl" class="mt-4 lg:mt-0 w-full">
          <!-- Tabs bar + desktop rounded filter button opposite it -->
          <div class="flex items-center justify-between gap-3">
            <TabsList
              class="w-full lg:max-w-md h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
            >
              <TabsTrigger
                value="stats"
                class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-chart class="size-4" />
                آمار و عملکرد
              </TabsTrigger>
              <TabsTrigger
                value="games"
                class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-date class="size-4" />
                بازی‌ها
              </TabsTrigger>
              <TabsTrigger
                value="roster"
                class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-users class="size-4" />
                اعضا
              </TabsTrigger>
            </TabsList>

            <Button
              v-if="hasAnyScopeOption && activeTab !== 'roster'"
              size="sm"
              variant="outline"
              class="relative hidden lg:inline-flex bg-card rounded-full h-11 px-5 shrink-0"
              aria-label="فیلتر بازه مسابقات"
              @click="scopeFilterOpen = true"
            >
              <icon-filter class="size-4" />
              فیلتر بازه
              <span
                v-if="hasActiveScope"
                class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
              />
            </Button>
          </div>

          <TabsContent value="stats" class="mt-3">
            <ViewPublicTeamStatsTab
              :team-id="team.id"
              :available-scopes="team.availableScopes"
              :scope="scope"
              :stats="teamStats"
              :recent-results="teamRecentResults"
              :loading="teamStatsLoading"
              @update:scope="onScopeChange"
            />
          </TabsContent>

          <TabsContent value="games" class="mt-3">
            <ViewPublicTeamGamesTab
              :available-scopes="team.availableScopes"
              :scope="scope"
              :sub-tab="gamesSubTab"
              :games="teamGames"
              :meta="teamGamesMeta"
              :loading="teamGamesLoading"
              :reloading="gamesPage === 1 && teamGamesLoading"
              :initialized="teamGamesInitialized"
              @update:scope="onScopeChange"
              @update:sub-tab="onSubTabChange"
              @load-more="loadMoreGames"
            />
          </TabsContent>

          <TabsContent value="roster" class="mt-3">
            <ViewPublicTeamRosterTab
              :roster="teamRoster"
              :loading="teamRosterLoading"
            />
          </TabsContent>
        </Tabs>
      </div>

      <ViewPublicScopeFilterDrawer
        v-if="hasAnyScopeOption"
        v-model:open="scopeFilterOpen"
        :available-scopes="team.availableScopes"
        :model-value="scope"
        @apply="applyScopeFromHeader"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { usePublicProfileStore } from "~/store/publicProfile";
import type { ScopeFilterValue } from "~/store/publicProfile/state";

const route = useRoute();
const router = useRouter();
const publicProfileStore = usePublicProfileStore();
const {
  team,
  teamLoading,
  teamNotFound,
  teamStats,
  teamStatsLoading,
  teamRecentResults,
  teamGames,
  teamGamesMeta,
  teamGamesLoading,
  teamGamesInitialized,
  teamRoster,
  teamRosterLoading,
} = storeToRefs(publicProfileStore);

type TeamTab = "stats" | "games" | "roster";
type GamesSubTab = "all" | "upcoming" | "results";

const resolveInitialTab = (): TeamTab => {
  const raw = route.query.tab;
  if (raw === "games" || raw === "roster") return raw;
  return "stats";
};

const activeTab = ref<TeamTab>(resolveInitialTab());
const gamesSubTab = ref<GamesSubTab>("all");
const gamesPage = ref(1);
const gamesPageSize = 15;
const rosterLoadedOnce = ref(false);

const scope = ref<ScopeFilterValue>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
});

const teamId = computed(() => String(route.params.id ?? ""));

watch(activeTab, (tab) => {
  if (route.query.tab !== tab) {
    router.replace({ query: { ...route.query, tab } });
  }
  if (!teamId.value || !team.value) return;

  if (tab === "games" && !teamGamesInitialized.value) {
    fetchTeamGames(false);
  } else if (tab === "roster" && !rosterLoadedOnce.value) {
    rosterLoadedOnce.value = true;
    publicProfileStore.getTeamRoster(teamId.value);
  }
});

const fetchTeamGames = (append = false) => {
  if (!teamId.value) return;
  if (!append) gamesPage.value = 1;
  return publicProfileStore.getTeamGames(
    teamId.value,
    {
      tab: gamesSubTab.value,
      ...scope.value,
      page: gamesPage.value,
      pageSize: gamesPageSize,
    },
    append,
  );
};

const loadMoreGames = () => {
  if (
    teamGamesLoading.value ||
    teamGames.value.length >= (teamGamesMeta.value?.total ?? 0)
  ) {
    return;
  }
  gamesPage.value += 1;
  fetchTeamGames(true);
};

const scopeFilterOpen = ref(false);

const hasActiveScope = computed(
  () =>
    scope.value.seasonId !== null ||
    scope.value.ageCategoryId !== null ||
    scope.value.seriesId !== null ||
    scope.value.editionId !== null,
);

const hasAnyScopeOption = computed(() => {
  const scopes = team.value?.availableScopes;
  if (!scopes) return false;
  return (
    scopes.seasons.length > 0 ||
    scopes.ageCategories.length > 0 ||
    scopes.series.length > 0 ||
    scopes.editions.length > 0
  );
});

const applyScopeFromHeader = (next: ScopeFilterValue) => {
  scopeFilterOpen.value = false;
  onScopeChange(next);
};

const onScopeChange = (next: ScopeFilterValue) => {
  scope.value = next;
  if (!teamId.value) return;
  publicProfileStore.getTeamStats(teamId.value, next);
  publicProfileStore.getTeamRecentResults(teamId.value, next);
  if (activeTab.value === "games" || teamGamesInitialized.value) {
    fetchTeamGames(false);
  }
};

const onSubTabChange = (nextSubTab: GamesSubTab) => {
  if (gamesSubTab.value === nextSubTab) return;
  gamesSubTab.value = nextSubTab;
  fetchTeamGames(false);
};

const loadAllTeamData = async () => {
  publicProfileStore.resetTeam();
  scope.value = {
    seasonId: null,
    ageCategoryId: null,
    seriesId: null,
    editionId: null,
  };
  gamesSubTab.value = "all";
  gamesPage.value = 1;
  rosterLoadedOnce.value = false;

  if (!teamId.value) return;
  const loaded = await publicProfileStore.getTeam(teamId.value);
  if (!loaded) return;

  publicProfileStore.getTeamStats(teamId.value, scope.value);
  publicProfileStore.getTeamRecentResults(teamId.value, scope.value);
  if (activeTab.value === "games") {
    fetchTeamGames(false);
  } else if (activeTab.value === "roster") {
    rosterLoadedOnce.value = true;
    publicProfileStore.getTeamRoster(teamId.value);
  }
};

watch(teamId, (nextId, prevId) => {
  if (nextId && nextId !== prevId) {
    loadAllTeamData();
  }
});

onMounted(() => {
  loadAllTeamData();
});

onBeforeUnmount(() => {
  publicProfileStore.resetTeam();
});

const handleBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    navigateTo("/directory");
  }
};
</script>
