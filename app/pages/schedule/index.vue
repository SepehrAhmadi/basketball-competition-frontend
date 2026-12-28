<template>
  <div class="mt-2 px-3! lg:px-0!">
    <LazyViewScheduleDesktopView
      v-if="isDesktop"
      :active-tab="activeTab"
      :filters="appliedFilters"
      :has-active-filter="hasActiveFilter"
      @update:active-tab="activeTab = $event"
      @open-filter="filterOpen = true"
      @clear="clearFilters"
    />

    <ViewScheduleMobileView
      v-else
      :active-tab="activeTab"
      :filters="appliedFilters"
      :has-active-filter="hasActiveFilter"
      @update:active-tab="activeTab = $event"
      @open-filter="filterOpen = true"
      @clear="clearFilters"
    />

    <ViewScheduleFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedFilters"
      @apply="applyFilters"
    />
  </div>
</template>

<script setup lang="ts">
import type { ScheduleFilterValue } from "~/components/view/schedule/FilterDrawer.vue";

type ScheduleTab = "upcoming" | "results";

const { isDesktop } = useViewport();
const route = useRoute();
const router = useRouter();

const resolveTab = (raw: unknown): ScheduleTab =>
  raw === "results" ? "results" : "upcoming";

const activeTab = ref<ScheduleTab>(resolveTab(route.query.tab));

watch(
  () => route.query.tab,
  (nextTab) => {
    activeTab.value = resolveTab(nextTab);
  },
);

watch(activeTab, (tab) => {
  if (route.query.tab !== tab) {
    router.replace({ query: { ...route.query, tab } });
  }
});

const filterOpen = ref(false);
const appliedFilters = ref<ScheduleFilterValue>({
  ageCategoryId: null,
  seriesId: null,
});

const hasActiveFilter = computed(() =>
  Boolean(appliedFilters.value.ageCategoryId || appliedFilters.value.seriesId),
);

const applyFilters = (value: ScheduleFilterValue) => {
  appliedFilters.value = { ...value };
  filterOpen.value = false;
};

const clearFilters = () => {
  appliedFilters.value = { ageCategoryId: null, seriesId: null };
};
</script>
