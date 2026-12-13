<template>
  <div class="mt-2 px-3!">
    <div class="flex justify-between items-center gap-2 mb-3">
      <div class="flex items-center gap-2 text-gray-600 dark:text-gray-200">
        <icon-date class="size-3.75" />
        <div class="text-[11px] font-medium">زمان‌بندی و نتایج</div>
      </div>

      <Button
        size="sm"
        variant="outline"
        class="relative bg-card"
        aria-label="فیلتر زمان‌بندی"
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

    <Tabs v-model="activeTab" dir="rtl" class="w-full">
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="upcoming"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-date class="size-4" />
          زنده و پیش‌رو
        </TabsTrigger>
        <TabsTrigger
          value="results"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-4" />
          نتایج
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upcoming" class="mt-3">
        <ViewScheduleUpcomingTab
          :filters="appliedFilters"
          @clear="clearFilters"
        />
      </TabsContent>

      <TabsContent value="results" class="mt-3">
        <ViewScheduleResultsTab
          :filters="appliedFilters"
          @clear="clearFilters"
        />
      </TabsContent>
    </Tabs>

    <ViewScheduleFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedFilters"
      @apply="applyFilters"
    />
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ScheduleFilterValue } from "~/components/view/schedule/FilterDrawer.vue";

type ScheduleTab = "upcoming" | "results";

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
