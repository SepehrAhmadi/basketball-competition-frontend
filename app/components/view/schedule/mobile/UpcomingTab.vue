<template>
  <div class="flex flex-col gap-4">
    <div v-if="isFirstLoading" class="flex flex-col gap-4" aria-hidden="true">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 px-1">
          <Skeleton class="size-2 rounded-full shrink-0" />
          <Skeleton class="h-3.5 w-24 rounded-md" />
        </div>
        <ViewScheduleGameCardSkeleton />
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 px-1">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-24 rounded-md" />
        </div>
        <ViewScheduleGameCardSkeleton
          v-for="n in 4"
          :key="`schedule-up-skel-${n}`"
        />
      </div>
    </div>

    <template v-else>
      <section v-if="liveGames.length > 0" class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 text-gray-600 dark:text-gray-200 px-1"
        >
          <span
            class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
            aria-hidden="true"
          />
          <div class="text-[11px] font-medium">در حال برگزاری</div>
        </div>

        <div class="flex flex-col gap-2">
          <ViewScheduleGameCard
            v-for="game in liveGames"
            :key="`schedule-live-${game.id}`"
            :game="game"
          />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 text-gray-600 dark:text-gray-200 px-1"
        >
          <icon-date class="size-3.75" />
          <div class="text-[11px] font-medium">بازی‌های پیش‌رو</div>
        </div>

        <Card
          v-if="upcomingGames.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-5"
          >
            <icon-date class="size-9 text-gray-500 dark:text-gray-300" />
            <div
              class="text-gray-500 dark:text-gray-300 text-[13px] text-center"
            >
              {{
                hasActiveFilter
                  ? "بازی پیش‌رویی با این فیلتر یافت نشد"
                  : "بازی پیش‌رویی ثبت نشده است"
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
          :has-more="hasMore"
          :loading="upcomingLoading && page > 1"
          @load-more="loadMore"
        >
          <div class="flex flex-col gap-2">
            <ViewScheduleGameCard
              v-for="game in upcomingGames"
              :key="`schedule-up-${game.id}`"
              :game="game"
            />
          </div>
        </InfiniteScroll>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { useScheduleStore } from "~/store/schedule";
import type { ScheduleFilterValue } from "../FilterDrawer.vue";

const props = defineProps<{
  filters: ScheduleFilterValue;
}>();

const emit = defineEmits<{
  (e: "clear"): void;
}>();

const scheduleStore = useScheduleStore();
const {
  liveGames,
  upcomingGames,
  upcomingMeta,
  upcomingLoading,
  upcomingInitialized,
} = storeToRefs(scheduleStore);

const page = ref(1);
const pageSize = 15;

const hasActiveFilter = computed(() =>
  Boolean(props.filters.ageCategoryId || props.filters.seriesId),
);

const hasMore = computed(
  () => upcomingGames.value.length < (upcomingMeta.value?.total ?? 0),
);

const isFirstLoading = computed(
  () =>
    upcomingLoading.value && (!upcomingInitialized.value || page.value === 1),
);

const load = (targetPage: number, append = false) =>
  scheduleStore.getPublicUpcoming(
    {
      page: targetPage,
      pageSize,
      ageCategoryId: props.filters.ageCategoryId,
      seriesId: props.filters.seriesId,
    },
    append,
  );

const loadMore = () => {
  if (upcomingLoading.value || !hasMore.value) return;
  page.value += 1;
  load(page.value, true);
};

watch(
  () => props.filters,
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
