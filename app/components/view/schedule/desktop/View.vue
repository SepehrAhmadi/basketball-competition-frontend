<template>
  <div class="flex flex-col gap-8 py-4">
    <!-- Top Commercial Hero -->
    <section class="grid grid-cols-12 gap-8 items-center">
      <!-- Right 7 cols: Title, subtitle, Tabs + Filter -->
      <div class="col-span-7 flex flex-col gap-5 min-w-0">
        <div class="flex flex-col gap-2.5">
          <div
            class="inline-flex items-center gap-2 w-fit rounded-full px-3.5 py-1 bg-card border border-border/70 shadow-xs text-[11px] font-medium text-gray-700 dark:text-gray-200"
          >
            <span
              class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
              aria-hidden="true"
            />
            <span>برنامه زنده و نتایج رسمی</span>
          </div>

          <h1
            class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            زمان‌بندی و نتایج مسابقات
          </h1>
          <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl">
            برنامه بازی‌های در حال برگزاری، مسابقات پیش‌رو و نتایج ثبت‌شده تمام رده‌های سنی و لیگ‌ها را به‌صورت لحظه‌ای دنبال کنید
          </p>
        </div>

        <div class="flex items-center gap-3 flex-wrap">
          <Tabs
            :model-value="activeTab"
            dir="rtl"
            class="w-full max-w-sm"
            @update:model-value="emit('update:activeTab', $event as ScheduleTab)"
          >
            <TabsList
              class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
            >
              <TabsTrigger
                value="upcoming"
                class="rounded-full text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-date class="size-4" />
                زنده و پیش‌رو
              </TabsTrigger>
              <TabsTrigger
                value="results"
                class="rounded-full text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-cup class="size-4" />
                نتایج
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            size="sm"
            variant="outline"
            class="relative bg-card rounded-full h-11 px-5"
            aria-label="فیلتر زمان‌بندی"
            @click="emit('openFilter')"
          >
            <icon-filter class="size-4" />
            فیلتر
            <span
              v-if="hasActiveFilter"
              class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
            />
          </Button>
        </div>
      </div>

      <!-- Left 5 cols: 3D Scoreboard & Whistle Visual -->
      <div class="col-span-5 flex items-center justify-center">
        <LayoutInteractive3DVisual
          :src="scheduleLiveImg"
          alt="زمان‌بندی و نتایج زنده بسکتبال"
          :max-tilt="7"
          class="w-full max-w-[340px]"
          img-class="max-h-[300px]"
        />
      </div>
    </section>

    <!-- Content Area -->
    <section class="pt-6 border-t border-border/60">
      <!-- Upcoming & Live Tab -->
      <div v-if="activeTab === 'upcoming'" class="flex flex-col gap-6">
        <div
          v-if="isUpcomingFirstLoading"
          class="grid grid-cols-2 gap-3"
          aria-hidden="true"
        >
          <ViewScheduleGameCardSkeleton
            v-for="n in 6"
            :key="`desk-up-skel-${n}`"
          />
        </div>

        <template v-else>
          <!-- Live Games -->
          <div v-if="liveGames.length > 0" class="flex flex-col gap-3">
            <div
              class="flex items-center gap-2 text-gray-700 dark:text-gray-200 px-1"
            >
              <span
                class="size-2.5 rounded-full bg-sport-accent animate-pulse shrink-0"
                aria-hidden="true"
              />
              <span class="text-sm font-semibold">در حال برگزاری</span>
              <span class="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                ({{ liveGames.length }})
              </span>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <ViewScheduleGameCard
                v-for="game in liveGames"
                :key="`desk-live-${game.id}`"
                :game="game"
              />
            </div>
          </div>

          <!-- Upcoming Games (hidden completely when empty and no active filter) -->
          <div
            v-if="upcomingGames.length > 0 || hasActiveFilter"
            class="flex flex-col gap-3"
          >
            <div
              class="flex items-center gap-2 text-gray-700 dark:text-gray-200 px-1"
            >
              <icon-date class="size-4 text-primary" />
              <span class="text-sm font-semibold">بازی‌های پیش‌رو</span>
              <span
                v-if="upcomingMeta?.total != null"
                class="text-xs text-gray-500 dark:text-gray-400 tabular-nums"
              >
                ({{ upcomingMeta.total }})
              </span>
            </div>

            <Card
              v-if="upcomingGames.length === 0"
              class="w-full shadow-xs! rounded-4xl"
            >
              <CardContent
                class="flex flex-col justify-center items-center gap-3 p-10"
              >
                <icon-date class="size-10 text-gray-400 dark:text-gray-300" />
                <div
                  class="text-gray-500 dark:text-gray-300 text-sm text-center"
                >
                  بازی پیش‌رویی با این فیلتر یافت نشد
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  aria-label="حذف فیلترها"
                  @click="emit('clear')"
                >
                  حذف فیلترها
                </Button>
              </CardContent>
            </Card>

            <InfiniteScroll
              v-else
              :has-more="hasMoreUpcoming"
              :loading="upcomingLoading && upcomingPage > 1"
              @load-more="loadMoreUpcoming"
            >
              <div class="grid grid-cols-2 gap-3">
                <ViewScheduleGameCard
                  v-for="game in upcomingGames"
                  :key="`desk-up-${game.id}`"
                  :game="game"
                />
              </div>
            </InfiniteScroll>
          </div>

          <Card
            v-else-if="liveGames.length === 0"
            class="w-full shadow-xs! rounded-4xl"
          >
            <CardContent
              class="flex flex-col justify-center items-center gap-3 p-10"
            >
              <icon-date class="size-10 text-gray-400 dark:text-gray-300" />
              <div
                class="text-gray-500 dark:text-gray-300 text-sm text-center"
              >
                در حال حاضر بازی زنده یا پیش‌رویی ثبت نشده است
              </div>
            </CardContent>
          </Card>
        </template>
      </div>

      <!-- Results Tab -->
      <div v-else class="flex flex-col gap-3">
        <div
          class="flex items-center gap-2 text-gray-700 dark:text-gray-200 px-1"
        >
          <icon-cup class="size-4 text-primary" />
          <span class="text-sm font-semibold">نتایج مسابقات</span>
          <span
            v-if="resultsMeta?.total != null && !isResultsFirstLoading"
            class="text-xs text-gray-500 dark:text-gray-400 tabular-nums"
          >
            ({{ resultsMeta.total }})
          </span>
        </div>

        <div
          v-if="isResultsFirstLoading"
          class="grid grid-cols-2 gap-3"
          aria-hidden="true"
        >
          <ViewScheduleGameCardSkeleton
            v-for="n in 6"
            :key="`desk-res-skel-${n}`"
          />
        </div>

        <Card
          v-else-if="resultsGames.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-10"
          >
            <icon-cup class="size-10 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-sm text-center">
              {{
                hasActiveFilter
                  ? "نتیجه‌ای با این فیلتر یافت نشد"
                  : "هنوز نتیجه‌ای ثبت نشده است"
              }}
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="emit('clear')"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreResults"
          :loading="resultsLoading && resultsPage > 1"
          @load-more="loadMoreResults"
        >
          <div class="grid grid-cols-2 gap-3">
            <ViewScheduleGameCard
              v-for="game in resultsGames"
              :key="`desk-res-${game.id}`"
              :game="game"
            />
          </div>
        </InfiniteScroll>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useScheduleStore } from "~/store/schedule";
import type { ScheduleFilterValue } from "~/components/view/schedule/FilterDrawer.vue";
import scheduleLiveImg from "~/assets/img/desktop/schedule-live.png";

type ScheduleTab = "upcoming" | "results";

const props = defineProps<{
  activeTab: ScheduleTab;
  filters: ScheduleFilterValue;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "update:activeTab", value: ScheduleTab): void;
  (e: "openFilter"): void;
  (e: "clear"): void;
}>();

const scheduleStore = useScheduleStore();
const {
  liveGames,
  upcomingGames,
  upcomingMeta,
  upcomingLoading,
  upcomingInitialized,
  resultsGames,
  resultsMeta,
  resultsLoading,
  resultsInitialized,
} = storeToRefs(scheduleStore);

const pageSize = 16;
const upcomingPage = ref(1);
const resultsPage = ref(1);

const hasMoreUpcoming = computed(
  () => upcomingGames.value.length < (upcomingMeta.value?.total ?? 0),
);
const isUpcomingFirstLoading = computed(
  () =>
    upcomingLoading.value &&
    (!upcomingInitialized.value || upcomingPage.value === 1),
);

const hasMoreResults = computed(
  () => resultsGames.value.length < (resultsMeta.value?.total ?? 0),
);
const isResultsFirstLoading = computed(
  () =>
    resultsLoading.value &&
    (!resultsInitialized.value || resultsPage.value === 1),
);

const loadUpcoming = (targetPage: number, append = false) =>
  scheduleStore.getPublicUpcoming(
    {
      page: targetPage,
      pageSize,
      ageCategoryId: props.filters.ageCategoryId,
      seriesId: props.filters.seriesId,
    },
    append,
  );

const loadResults = (targetPage: number, append = false) =>
  scheduleStore.getPublicResults(
    {
      page: targetPage,
      pageSize,
      ageCategoryId: props.filters.ageCategoryId,
      seriesId: props.filters.seriesId,
    },
    append,
  );

const loadMoreUpcoming = () => {
  if (upcomingLoading.value || !hasMoreUpcoming.value) return;
  upcomingPage.value += 1;
  loadUpcoming(upcomingPage.value, true);
};

const loadMoreResults = () => {
  if (resultsLoading.value || !hasMoreResults.value) return;
  resultsPage.value += 1;
  loadResults(resultsPage.value, true);
};

watch(
  () => props.activeTab,
  (tab) => {
    if (tab === "upcoming" && !upcomingInitialized.value) {
      upcomingPage.value = 1;
      loadUpcoming(1, false);
    } else if (tab === "results" && !resultsInitialized.value) {
      resultsPage.value = 1;
      loadResults(1, false);
    }
  },
);

watch(
  () => props.filters,
  () => {
    upcomingPage.value = 1;
    resultsPage.value = 1;
    if (props.activeTab === "upcoming") {
      loadUpcoming(1, false);
    } else {
      loadResults(1, false);
    }
  },
  { deep: true },
);

onMounted(() => {
  if (props.activeTab === "upcoming") {
    loadUpcoming(1, false);
  } else {
    loadResults(1, false);
  }
});
</script>
