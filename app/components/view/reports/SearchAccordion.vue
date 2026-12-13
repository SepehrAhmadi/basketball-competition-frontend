<template>
  <div class="flex flex-col gap-3">
    <!-- Search bar -->
    <div class="relative">
      <icon-search
        class="absolute inset-s-3.5 top-1/2 -translate-y-1/2 size-4.5 text-gray-400 pointer-events-none"
      />
      <Input
        v-model="searchText"
        :placeholder="searchPlaceholder"
        :aria-label="searchPlaceholder"
        class="ps-10 pe-10 h-11 rounded-full bg-card border-gray-200 dark:border-gray-700"
      />
      <Button
        v-if="searchText.trim() !== ''"
        type="button"
        variant="ghost"
        size="icon-sm"
        class="absolute inset-e-1.5 top-1/2 -translate-y-1/2 rounded-full text-gray-400"
        aria-label="پاک کردن جستجو"
        @click="clearSearch"
      >
        <icon-close class="size-4" />
      </Button>
    </div>

    <!-- Accordion search panel (Vue Transition) -->
    <Transition
      @before-enter="onAccordionBeforeEnter"
      @enter="onAccordionEnter"
      @after-enter="onAccordionAfterEnter"
      @before-leave="onAccordionBeforeLeave"
      @leave="onAccordionLeave"
      @after-leave="onAccordionAfterLeave"
    >
      <div v-if="isSearchActive" class="overflow-hidden">
        <div class="flex flex-col gap-2.5">
          <!-- Panel header -->
          <div
            class="flex items-center justify-between gap-2 px-1 text-[10px] text-gray-500 dark:text-gray-300"
          >
            <span>{{ panelTitle }}</span>
            <span
              v-if="activeMeta && activeInitialized && !isSearchWaiting"
              class="shrink-0 tabular-nums"
            >
              {{ activeMeta.total }} مورد
            </span>
          </div>

          <!-- Search loading skeletons -->
          <div
            v-if="(activeLoading && page === 1) || isSearchWaiting"
            class="flex flex-col gap-2"
            aria-hidden="true"
          >
            <Card
              v-for="n in 3"
              :key="`rep-search-skel-${n}`"
              class="w-full shadow-xs! rounded-4xl py-3 px-1"
            >
              <CardContent class="px-3 flex items-center gap-2.5">
                <Skeleton class="w-11 h-11 rounded-full shrink-0" />
                <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                  <Skeleton class="h-3.5 w-28 rounded-md" />
                  <Skeleton class="h-3 w-36 rounded-md" />
                </div>
                <Skeleton class="h-6 w-12 rounded-full shrink-0" />
                <Skeleton class="size-4 rounded-md shrink-0" />
              </CardContent>
            </Card>
          </div>

          <!-- Search empty state -->
          <div
            v-else-if="activeItemsCount === 0"
            class="flex flex-col justify-center items-center gap-2 py-6"
          >
            <icon-search class="size-7 text-gray-400" />
            <div
              class="text-gray-500 dark:text-gray-300 text-[12px] text-center"
            >
              نتیجه‌ای برای «{{ debouncedSearch.trim() }}» یافت نشد
            </div>
          </div>

          <!-- Search results list -->
          <InfiniteScroll
            v-else
            :has-more="hasMore"
            :loading="activeLoading && page > 1"
            @load-more="loadMore"
          >
            <TransitionGroup
              tag="div"
              class="flex flex-col gap-2"
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <template v-if="mode === 'players'">
                <NuxtLink
                  v-for="player in playerSearchItems"
                  :key="`search-player-${player.userId}`"
                  :to="`/users/${player.userId}`"
                  class="block"
                  :aria-label="`مشاهده آمار ${player.fullName}`"
                >
                  <Card
                    class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
                  >
                    <CardContent class="px-3 flex items-center gap-2.5">
                      <div
                        class="w-11 h-11 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
                      >
                        <img
                          :src="player.photoUrl || defaultAvatar"
                          :alt="player.fullName"
                          class="w-full h-full object-cover"
                        />
                      </div>

                      <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span class="text-[12px] font-semibold truncate">
                          {{ player.fullName }}
                        </span>
                        <div
                          class="flex flex-wrap items-center gap-1 text-[9px] text-gray-500 dark:text-gray-400"
                        >
                          <span v-if="player.team" class="truncate max-w-28">
                            {{ player.team.name }}
                          </span>
                          <span v-if="player.team">·</span>
                          <span class="tabular-nums shrink-0">
                            {{ player.gamesPlayed }} بازی
                          </span>
                        </div>
                      </div>

                      <span
                        class="shrink-0 text-[11px] font-bold tabular-nums rounded-full px-2.5 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                      >
                        {{ formatPlayerMetric(player.metricValue) }}
                      </span>

                      <icon-arrow-left
                        class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
                      />
                    </CardContent>
                  </Card>
                </NuxtLink>
              </template>

              <template v-else>
                <NuxtLink
                  v-for="team in teamSearchItems"
                  :key="`search-team-${team.teamId}`"
                  :to="`/teams/${team.teamId}`"
                  class="block"
                  :aria-label="`مشاهده تیم ${team.name}`"
                >
                  <Card
                    class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
                  >
                    <CardContent class="px-3 flex items-center gap-2.5">
                      <div
                        class="w-11 h-11 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
                      >
                        <img
                          v-if="team.logoUrl"
                          :src="team.logoUrl"
                          :alt="team.name"
                          class="w-full h-full object-cover"
                        />
                        <img
                          v-else
                          :src="teamLogo"
                          alt="لوگوی تیم"
                          class="w-full h-full object-cover p-1.5"
                        />
                      </div>

                      <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span class="text-[12px] font-semibold truncate">
                          {{ team.name }}
                        </span>
                        <div
                          class="flex flex-wrap items-center gap-1 text-[9px] text-gray-500 dark:text-gray-400"
                        >
                          <span class="truncate max-w-28">
                            {{ team.organization.name }}
                          </span>
                          <template v-if="team.ageCategory">
                            <span>·</span>
                            <span class="shrink-0">
                              {{ team.ageCategory.name }}
                            </span>
                          </template>
                        </div>
                        <div
                          class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums"
                        >
                          {{ team.summary.wins }} برد ·
                          {{ team.summary.losses }} باخت ·
                          {{ team.summary.gamesPlayed }} بازی
                        </div>
                      </div>

                      <span
                        :dir="teamMetric === 'pointDiff' ? 'ltr' : undefined"
                        class="shrink-0 text-[11px] font-bold tabular-nums rounded-full px-2.5 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                      >
                        {{ formatTeamMetric(team.metricValue) }}
                      </span>

                      <icon-arrow-left
                        class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
                      />
                    </CardContent>
                  </Card>
                </NuxtLink>
              </template>
            </TransitionGroup>
          </InfiniteScroll>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import defaultAvatar from "~/assets/img/avatar.png";
import teamLogo from "~/assets/img/icon/team.png";
import { Skeleton } from "~/components/ui/skeleton";
import type { ScopeFilterValue } from "~/store/publicProfile/state";
import { useReportsStore } from "~/store/reports";
import type {
  PublicPlayerLeaderMetric,
  PublicTeamLeaderMetric,
} from "~/store/reports/state";

const props = defineProps<{
  mode: "players" | "teams";
  scope: ScopeFilterValue;
  playerMetric: PublicPlayerLeaderMetric;
  teamMetric: PublicTeamLeaderMetric;
}>();

const reportsStore = useReportsStore();
const {
  playerSearchItems,
  playerSearchMeta,
  playerSearchLoading,
  playerSearchInitialized,
  teamSearchItems,
  teamSearchMeta,
  teamSearchLoading,
  teamSearchInitialized,
} = storeToRefs(reportsStore);

const searchText = ref("");
const debouncedSearch = ref("");
const page = ref(1);
const pageSize = 10;

const searchPlaceholder = computed(() =>
  props.mode === "players"
    ? "جستجوی نام بازیکن..."
    : "جستجوی نام تیم یا باشگاه...",
);

const panelTitle = computed(() =>
  props.mode === "players" ? "نتایج جستجوی بازیکنان" : "نتایج جستجوی تیم‌ها",
);

const isSearchActive = computed(() => searchText.value.trim().length > 0);
const isSearchWaiting = computed(
  () => searchText.value.trim() !== debouncedSearch.value.trim(),
);

const activeMeta = computed(() =>
  props.mode === "players" ? playerSearchMeta.value : teamSearchMeta.value,
);
const activeLoading = computed(() =>
  props.mode === "players"
    ? playerSearchLoading.value
    : teamSearchLoading.value,
);
const activeInitialized = computed(() =>
  props.mode === "players"
    ? playerSearchInitialized.value
    : teamSearchInitialized.value,
);
const activeItemsCount = computed(() =>
  props.mode === "players"
    ? playerSearchItems.value.length
    : teamSearchItems.value.length,
);

const hasMore = computed(
  () => activeItemsCount.value < (activeMeta.value?.total ?? 0),
);

const isPlayerPercentMetric = computed(
  () =>
    props.playerMetric === "fgPct" ||
    props.playerMetric === "fg3Pct" ||
    props.playerMetric === "ftPct",
);

const formatPlayerMetric = (val: number): string =>
  isPlayerPercentMetric.value ? `${val}%` : String(val);

const formatTeamMetric = (val: number): string => {
  if (
    props.teamMetric === "winPct" ||
    props.teamMetric === "fgPct" ||
    props.teamMetric === "fg3Pct"
  ) {
    return `${val}%`;
  }
  if (props.teamMetric === "pointDiff" && val > 0) {
    return `+${val}`;
  }
  return String(val);
};

const runSearch = (targetPage: number, append = false) => {
  const q = debouncedSearch.value.trim();
  if (!q) return;

  if (props.mode === "players") {
    return reportsStore.searchPlayerLeaders(
      {
        ...props.scope,
        metric: props.playerMetric,
        minGames: 1,
        search: q,
        page: targetPage,
        pageSize,
      },
      append,
    );
  }

  return reportsStore.searchTeamLeaders(
    {
      ...props.scope,
      metric: props.teamMetric,
      minGames: 1,
      search: q,
      page: targetPage,
      pageSize,
    },
    append,
  );
};

const loadMore = () => {
  if (activeLoading.value || !hasMore.value) return;
  page.value += 1;
  runSearch(page.value, true);
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchText, (nextVal) => {
  if (searchTimer) clearTimeout(searchTimer);
  if (nextVal.trim() === "") {
    debouncedSearch.value = "";
    reportsStore.clearSearchResults();
    return;
  }
  searchTimer = setTimeout(() => {
    debouncedSearch.value = nextVal;
  }, 350);
});

const clearSearch = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchText.value = "";
  debouncedSearch.value = "";
  page.value = 1;
  reportsStore.clearSearchResults();
};

watch(
  () => props.mode,
  () => {
    clearSearch();
  },
);

watch(
  [
    debouncedSearch,
    () => props.scope,
    () => props.playerMetric,
    () => props.teamMetric,
  ],
  () => {
    const q = debouncedSearch.value.trim();
    if (!q) {
      reportsStore.clearSearchResults();
      return;
    }
    page.value = 1;
    runSearch(1, false);
  },
  { deep: true },
);

// Vue <Transition> hooks for smooth accordion expand/collapse
const onAccordionBeforeEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "0";
  htmlEl.style.opacity = "0";
};

const onAccordionEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.transition = "height 260ms ease, opacity 220ms ease";
  void htmlEl.offsetHeight;
  htmlEl.style.height = `${htmlEl.scrollHeight}px`;
  htmlEl.style.opacity = "1";
};

const onAccordionAfterEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "";
  htmlEl.style.opacity = "";
  htmlEl.style.transition = "";
};

const onAccordionBeforeLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = `${htmlEl.scrollHeight}px`;
  htmlEl.style.opacity = "1";
};

const onAccordionLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.transition = "height 220ms ease, opacity 180ms ease";
  void htmlEl.offsetHeight;
  htmlEl.style.height = "0";
  htmlEl.style.opacity = "0";
};

const onAccordionAfterLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "";
  htmlEl.style.opacity = "";
  htmlEl.style.transition = "";
};

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
