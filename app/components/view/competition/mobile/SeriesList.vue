<template>
  <div class="px-3">
    <template v-if="seriesLoading">
      <Card
        v-for="n in 4"
        :key="`series-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl py-3 px-1 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3">
          <div class="w-full flex items-center gap-3">
            <Skeleton class="w-15 h-15 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-1.5">
              <Skeleton class="h-5 w-32 rounded-md" />
              <Skeleton class="h-4 w-44 rounded-md" />
            </div>
            <Skeleton class="h-5 w-14 rounded-md shrink-0" />
          </div>
        </CardContent>
      </Card>
    </template>

    <Card
      v-else-if="seriesList.length === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px]">
          لیگی یافت نشد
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

    <div v-else class="flex flex-col gap-2">
      <ViewCompetitionSeriesCard
        v-for="item in seriesList"
        :key="item.id"
        :series="item"
      />
    </div>

    <Pagination
      v-if="!seriesLoading && pageCount > 1"
      v-model:page="page"
      :items-per-page="pageSize"
      :total="seriesListMeta?.total ?? 0"
      :sibling-count="1"
      show-edges
      class="mt-4"
      aria-label="صفحه‌بندی لیگ‌ها"
    >
      <PaginationContent>
        <PaginationPrevious aria-label="صفحه قبلی" />
        <PaginationItem
          v-for="pageNumber in pageCount"
          :key="pageNumber"
          :value="pageNumber"
          :is-active="pageNumber === page"
          :aria-label="`صفحه ${pageNumber}`"
          class="w-7! h-7! p-1! text-[12px]!"
        >
          {{ pageNumber }}
        </PaginationItem>
        <PaginationNext aria-label="صفحه بعدی" />
      </PaginationContent>
    </Pagination>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import { useLeagueStore } from "~/store/league";
import type { SeriesFilterValue } from "../FilterDrawer.vue";

const props = defineProps<{
  filters: SeriesFilterValue;
}>();

const emit = defineEmits<{
  (e: "clear"): void;
}>();

const page = ref(1);
const pageSize = 10;

const leagueStore = useLeagueStore();
const { seriesList, seriesListMeta, seriesLoading } = storeToRefs(leagueStore);

const pageCount = computed(() =>
  Math.ceil((seriesListMeta.value?.total ?? 0) / pageSize),
);

const hasActiveFilter = computed(() => {
  const f = props.filters;
  if (!f) return false;
  return Boolean(
    (typeof f.search === "string" && f.search.trim() !== "") ||
      f.status ||
      f.ageCategoryId,
  );
});

const load = (targetPage = page.value) => {
  return leagueStore.getPublicSeriesList({
    page: targetPage,
    pageSize,
    ...props.filters,
  });
};

watch(page, (nextPage) => {
  load(nextPage);
});

watch(pageCount, (totalPages) => {
  if (totalPages > 0 && page.value > totalPages) {
    page.value = totalPages;
  }
});

watch(
  () => props.filters,
  () => {
    if (page.value === 1) {
      load(1);
    } else {
      page.value = 1;
    }
  },
  { deep: true },
);

onMounted(() => {
  load(1);
});

defineExpose({ reload: () => load(page.value) });
</script>
