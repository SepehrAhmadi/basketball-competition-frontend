<template>
  <div class="mt-2">
    <!-- Section 1: Open-for-registration slider (hidden completely if empty) -->
    <section v-show="showRegistrationSection" class="mb-5">
      <ScrollAdaptive
        class="flex justify-between items-center gap-2 mb-2 px-3!"
      >
        <div class="flex items-center gap-2">
          <icon-cup class="size-3.75" />
          <div class="text-[13px] font-medium">در حال ثبت‌نام</div>
        </div>
      </ScrollAdaptive>

      <ViewCompetitionLeagueSlider
        ref="sliderRef"
        @register="openRegisterDrawer"
      />
    </section>

    <!-- Section 2: All active league series (latest season status) -->
    <section>
      <ScrollAdaptive
        v-if="!showRegistrationSection"
        v-slot="{ scrolled }"
        class="flex justify-between items-center gap-2 mb-2 px-3!"
      >
        <div class="flex items-center gap-2 min-w-0">
          <icon-cup class="size-3.75 shrink-0" />
          <div class="text-[13px] font-medium truncate">لیگ‌ها</div>
          <span
            v-if="seriesLatestSeason?.name"
            :class="
              cn(
                'text-[11px] rounded-full px-2 py-0.5 shrink-0 transition-colors duration-300',
                scrolled
                  ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                  : 'bg-white/20 text-white',
              )
            "
          >
            {{ seriesLatestSeason.name }}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          class="relative transition-colors duration-300 bg-white! text-gray-900! border-white!"
          aria-label="فیلتر لیگ‌ها"
          @click="filterOpen = true"
        >
          <icon-filter class="size-4" />
          فیلتر
          <span
            v-if="hasActiveFilter"
            class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-amber-400"
          />
        </Button>
      </ScrollAdaptive>

      <div
        v-else
        class="flex justify-between items-center gap-2 mb-2 px-3!"
      >
        <div class="flex items-center gap-2 min-w-0 text-gray-500 dark:text-gray-300">
          <icon-cup class="size-3.75 shrink-0" />
          <div class="text-[13px] font-medium truncate">لیگ‌ها</div>
          <span
            v-if="seriesLatestSeason?.name"
            class="text-[11px] rounded-full px-2 py-0.5 shrink-0 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
          >
            {{ seriesLatestSeason.name }}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          class="relative"
          aria-label="فیلتر لیگ‌ها"
          @click="filterOpen = true"
        >
          <icon-filter class="size-4" />
          فیلتر
          <span
            v-if="hasActiveFilter"
            class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-primary"
          />
        </Button>
      </div>

      <ViewCompetitionSeriesList
        ref="seriesListRef"
        :filters="appliedFilters"
        @clear="clearFilters"
      />
    </section>

    <ViewCompetitionFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedFilters"
      @apply="applyFilters"
    />

    <ViewLeagueRegisterTeamDrawer
      v-model:open="registerOpen"
      :edition-id="registerEditionId"
      @registered="onTeamRegistered"
    />
  </div>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import { useLeagueStore } from "~/store/league";
import type { SeriesFilterValue } from "~/components/view/competition/FilterDrawer.vue";

const leagueStore = useLeagueStore();
const {
  registrationList,
  registrationLoading,
  registrationInitialized,
  seriesLatestSeason,
} = storeToRefs(leagueStore);

const showRegistrationSection = computed(
  () =>
    registrationLoading.value ||
    !registrationInitialized.value ||
    registrationList.value.length > 0,
);

const filterOpen = ref(false);
const appliedFilters = ref<SeriesFilterValue>({
  search: null,
  status: null,
  ageCategoryId: null,
});

const hasActiveFilter = computed(() => {
  const f = appliedFilters.value;
  if (typeof f.search === "string" && f.search.trim() !== "") return true;
  return Boolean(f.status || f.ageCategoryId);
});

const applyFilters = (value: SeriesFilterValue) => {
  appliedFilters.value = { ...value };
  filterOpen.value = false;
};

const clearFilters = () => {
  appliedFilters.value = {
    search: null,
    status: null,
    ageCategoryId: null,
  };
};

// ─── Team registration drawer ──────────────────────────────────────────

const registerOpen = ref(false);
const registerEditionId = ref<number | string | null>(null);
const sliderRef = ref<{ reload: () => void } | null>(null);
const seriesListRef = ref<{ reload: () => void } | null>(null);

const openRegisterDrawer = (editionId: number | string) => {
  registerEditionId.value = editionId;
  registerOpen.value = true;
};

const onTeamRegistered = () => {
  sliderRef.value?.reload();
  seriesListRef.value?.reload();
};
</script>
