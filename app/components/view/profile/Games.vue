<template>
  <div class="flex flex-col gap-5">
    <div v-if="isFirstLoading" class="flex flex-col gap-5" aria-hidden="true">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-32 rounded-md" />
        </div>
        <ViewScheduleGameCardSkeleton />
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex justify-between items-center gap-2">
          <div class="flex items-center gap-2">
            <Skeleton class="size-3.75 rounded-md" />
            <Skeleton class="h-3.5 w-28 rounded-md" />
          </div>
          <Skeleton class="h-8 w-16 rounded-md" />
        </div>
        <div class="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <ViewScheduleGameCardSkeleton
            v-for="n in 3"
            :key="`my-games-skel-${n}`"
          />
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Top section: Upcoming & live slider -->
      <section class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 text-gray-500 dark:text-gray-300"
        >
          <span
            v-if="hasLiveGame"
            class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
            aria-hidden="true"
          />
          <icon-date v-else class="size-3.75" />
          <div class="text-[11px] font-medium">بازی‌های زنده و پیش‌رو</div>
        </div>

        <Card
          v-if="myUpcomingGames.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-2 p-4"
          >
            <icon-date class="size-8 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-[12px]">
              بازی پیش‌رویی برای شما ثبت نشده است
            </div>
          </CardContent>
        </Card>

        <div v-else class="-mx-3">
          <Swiper
            dir="rtl"
            :slides-per-view="myUpcomingGames.length > 1 ? 1.12 : 1"
            :space-between="10"
            :centered-slides="myUpcomingGames.length > 1"
            :grab-cursor="true"
            :class="
              myUpcomingGames.length > 1 ? 'items-stretch' : 'items-stretch px-3!'
            "
          >
            <SwiperSlide
              v-for="game in myUpcomingGames"
              :key="`my-up-${game.id}`"
              class="h-auto!"
            >
              <ViewScheduleGameCard :game="game" />
            </SwiperSlide>
          </Swiper>
        </div>
      </section>

      <!-- Bottom section: Past results with filters & infinite scroll -->
      <section class="flex flex-col gap-2">
        <div class="flex justify-between items-center gap-2">
          <div
            class="flex items-center gap-2 text-gray-500 dark:text-gray-300"
          >
            <icon-cup class="size-3.75" />
            <div class="text-[11px] font-medium">نتایج بازی‌های من</div>
          </div>

          <Button
            size="sm"
            variant="outline"
            class="relative bg-card lg:rounded-full lg:px-4"
            aria-label="فیلتر بازی‌های من"
            @click="filterOpen = true"
          >
            <icon-filter class="size-4" />
            فیلتر
            <span
              v-if="hasActiveFilter"
              class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
            />
          </Button>
        </div>

        <Card
          v-if="myResultsGames.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-5"
          >
            <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
            <div
              class="text-gray-500 dark:text-gray-300 text-[13px] text-center"
            >
              {{
                hasActiveFilter
                  ? "نتیجه‌ای با این فیلتر یافت نشد"
                  : "هنوز بازی تمام‌شده‌ای ندارید"
              }}
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="clearFilters"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMore"
          :loading="myGamesLoading && page > 1"
          @load-more="loadMore"
        >
          <div class="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <ViewScheduleGameCard
              v-for="game in myResultsGames"
              :key="`my-res-${game.id}`"
              :game="game"
            />
          </div>
        </InfiniteScroll>
      </section>
    </template>

    <ViewProfileGamesFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedFilters"
      @apply="applyFilters"
    />
  </div>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import { Skeleton } from "~/components/ui/skeleton";
import { useScheduleStore } from "~/store/schedule";
import type { MyGamesFilterValue } from "./GamesFilterDrawer.vue";

const scheduleStore = useScheduleStore();
const { myUpcomingGames, myResultsGames, myResultsMeta, myGamesLoading } =
  storeToRefs(scheduleStore);

const page = ref(1);
const pageSize = 15;
const initialLoaded = ref(false);
const filterOpen = ref(false);

const appliedFilters = ref<MyGamesFilterValue>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
});

const hasActiveFilter = computed(() =>
  Boolean(
    appliedFilters.value.seasonId ||
      appliedFilters.value.ageCategoryId ||
      appliedFilters.value.seriesId,
  ),
);

const hasLiveGame = computed(() =>
  myUpcomingGames.value.some((g) => g.status === "LIVE"),
);

const hasMore = computed(
  () => myResultsGames.value.length < (myResultsMeta.value?.total ?? 0),
);

const isFirstLoading = computed(
  () => myGamesLoading.value && (!initialLoaded.value || page.value === 1),
);

const load = async (targetPage: number, append = false) => {
  await scheduleStore.getMyGames(
    {
      page: targetPage,
      pageSize,
      seasonId: appliedFilters.value.seasonId,
      ageCategoryId: appliedFilters.value.ageCategoryId,
      seriesId: appliedFilters.value.seriesId,
    },
    append,
  );
  initialLoaded.value = true;
};

const loadMore = () => {
  if (myGamesLoading.value || !hasMore.value) return;
  page.value += 1;
  load(page.value, true);
};

const applyFilters = (value: MyGamesFilterValue) => {
  appliedFilters.value = { ...value };
  filterOpen.value = false;
};

const clearFilters = () => {
  appliedFilters.value = { seasonId: null, ageCategoryId: null, seriesId: null };
};

watch(
  appliedFilters,
  () => {
    page.value = 1;
    load(1, false);
  },
  { deep: true },
);

onMounted(() => {
  page.value = 1;
  load(1, false);
});
</script>
