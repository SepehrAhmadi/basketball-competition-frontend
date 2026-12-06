<template>
  <div>
    <template v-if="mySeriesLoading">
      <!-- Skeleton header -->
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" aria-hidden="true" />
          <Skeleton class="h-5 w-16 rounded-md" aria-hidden="true" />
        </div>
      </div>
      <!-- Skeleton content -->
      <Card
        v-for="n in pageSize"
        :key="`league-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3">
          <div class="flex justify-start items-center gap-1">
            <div class="w-full flex justify-start items-center gap-2">
              <Skeleton class="w-15 h-15 rounded-full shrink-0" />
              <div
                class="shrink w-full flex-1 flex justify-between items-center gap-4"
              >
                <div class="flex flex-col gap-1.5">
                  <Skeleton class="h-5.25 w-28 rounded-md" />
                  <Skeleton class="h-4.5 w-40 rounded-md" />
                </div>
              </div>
              <Skeleton class="h-5.25 w-14 rounded-md shrink-0" />
            </div>
          </div>
        </CardContent>
      </Card>
    </template>

    <template v-else>
      <Card
        v-if="mySeriesList.length <= 0"
        class="w-full shadow-xs! rounded-4xl"
      >
        <CardContent
          class="flex flex-col justify-center items-center gap-3 p-4"
        >
          <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
          <div class="text-gray-500 dark:text-gray-300 text-[15px]">
            در حال حاضر در هیچ لیگی حضور ندارید
          </div>
        </CardContent>
      </Card>

      <template v-else>
        <!-- Header -->
        <div class="flex justify-between items-center gap-2 mb-2">
          <div class="flex items-center gap-2">
            <icon-cup class="size-3.75 text-gray-500 dark:text-gray-300" />
            <div class="text-[13px] text-gray-500 dark:text-gray-300">
              لیگ‌ها
            </div>
          </div>
        </div>

        <!-- Series cards -->
        <Card
          v-for="item in mySeriesList"
          :key="item.series.id"
          class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
        >
          <CardContent class="px-3">
            <div class="w-full flex justify-start items-center gap-3">
              <div
                class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
              >
                <img
                  v-if="item.series?.logoUrl"
                  :src="item.series.logoUrl"
                  :alt="item.series?.name ?? 'لوگوی لیگ'"
                  class="w-full h-full object-cover"
                />
                <icon-cup v-else class="size-7 text-white" />
              </div>

              <div class="flex-1 min-w-0 flex flex-col gap-1">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="text-[14px] font-semibold truncate">
                    {{ item.series?.name ?? "—" }}
                  </div>
                  <span
                    v-if="item.latestMyEdition?.status"
                    :class="
                      cn(
                        'w-fit shrink-0 text-[10px] font-semibold rounded-full px-2 py-0.5',
                        getLeagueStatusClass(item.latestMyEdition.status),
                      )
                    "
                  >
                    {{ getLeagueStatusLabel(item.latestMyEdition.status) }}
                  </span>
                </div>

                <div
                  class="flex flex-wrap items-center gap-1.5 text-[11px] text-gray-600 dark:text-gray-300"
                >
                  <span v-if="item.latestMyEdition?.season?.name">
                    {{ item.latestMyEdition.season.name }}
                  </span>
                  <span
                    v-if="
                      item.latestMyEdition?.season?.name &&
                      item.series?.ageCategory?.name
                    "
                  >
                    |
                  </span>
                  <span v-if="item.series?.ageCategory?.name">
                    {{ item.series.ageCategory.name }}
                  </span>
                  <template v-if="(item.myEditionsCount ?? 0) > 1">
                    <span>|</span>
                    <span>{{ item.myEditionsCount }} دوره</span>
                  </template>
                </div>

                <div
                  v-if="(item.myRoles ?? []).length > 0"
                  class="flex flex-wrap items-center gap-1 mt-0.5"
                >
                  <span
                    v-for="role in item.myRoles"
                    :key="role"
                    class="w-fit text-[10px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"
                  >
                    {{ getLeagueRoleLabel(role) }}
                  </span>
                </div>
              </div>

              <NuxtLink
                :to="`/profile/league/${item.series.id}`"
                class="flex items-center gap-1 text-[13px] font-semibold text-gray-700 dark:text-gray-200 shrink-0"
                :aria-label="`مشاهده ${item.series?.name ?? 'لیگ'}`"
              >
                <div>مشاهده</div>
                <icon-arrow-left class="size-4" />
              </NuxtLink>
            </div>
          </CardContent>
        </Card>
      </template>
    </template>

    <Pagination
      v-if="!mySeriesLoading && pageCount > 1"
      v-model:page="page"
      :items-per-page="pageSize"
      :total="mySeriesListMeta?.total ?? 0"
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
          class="w-7! h-7! p-1! text-[14px]!"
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
import { cn } from "~/lib/utils";
import { useLeagueStore } from "~/store/league";

const leagueStore = useLeagueStore();
const { mySeriesList, mySeriesListMeta, mySeriesLoading } =
  storeToRefs(leagueStore);

const { getLeagueStatusLabel, getLeagueStatusClass, getLeagueRoleLabel } =
  useLeagueFormatters();

const page = ref(1);
const pageSize = 3;
const pageCount = computed(() =>
  Math.ceil((mySeriesListMeta.value?.total ?? 0) / pageSize),
);

const loadMySeries = () => {
  return leagueStore.getMySeries({
    page: page.value,
    pageSize,
  });
};

watch(page, () => {
  loadMySeries();
});

watch(pageCount, (newPageCount) => {
  if (newPageCount > 0 && page.value > newPageCount) {
    page.value = newPageCount;
  }
});

onMounted(() => {
  loadMySeries();
});
</script>
