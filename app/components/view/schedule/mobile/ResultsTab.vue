<template>
  <div>
    <div v-if="isFirstLoading" class="flex flex-col gap-2" aria-hidden="true">
      <ViewScheduleGameCardSkeleton
        v-for="n in 4"
        :key="`schedule-res-skel-${n}`"
      />
    </div>

    <Card
      v-else-if="resultsGames.length === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-5">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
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
      :has-more="hasMore"
      :loading="resultsLoading && page > 1"
      @load-more="loadMore"
    >
      <div class="flex flex-col gap-2">
        <ViewScheduleGameCard
          v-for="game in resultsGames"
          :key="`schedule-res-${game.id}`"
          :game="game"
        />
      </div>
    </InfiniteScroll>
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
const { resultsGames, resultsMeta, resultsLoading, resultsInitialized } =
  storeToRefs(scheduleStore);

const page = ref(1);
const pageSize = 15;

const hasActiveFilter = computed(() =>
  Boolean(props.filters.ageCategoryId || props.filters.seriesId),
);

const hasMore = computed(
  () => resultsGames.value.length < (resultsMeta.value?.total ?? 0),
);

const isFirstLoading = computed(
  () => resultsLoading.value && (!resultsInitialized.value || page.value === 1),
);

const load = (targetPage: number, append = false) =>
  scheduleStore.getPublicResults(
    {
      page: targetPage,
      pageSize,
      ageCategoryId: props.filters.ageCategoryId,
      seriesId: props.filters.seriesId,
    },
    append,
  );

const loadMore = () => {
  if (resultsLoading.value || !hasMore.value) return;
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
