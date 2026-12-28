<template>
  <div class="mt-2">
    <LazyViewCompetitionDesktopView
      v-if="isDesktop"
      ref="desktopViewRef"
      :filters="appliedFilters"
      :has-active-filter="hasActiveFilter"
      @register="openRegisterDrawer"
      @open-filter="filterOpen = true"
      @clear="clearFilters"
    />

    <ViewCompetitionMobileView
      v-else
      ref="mobileViewRef"
      :show-registration-section="showRegistrationSection"
      :series-latest-season="seriesLatestSeason"
      :filters="appliedFilters"
      :has-active-filter="hasActiveFilter"
      @register="openRegisterDrawer"
      @open-filter="filterOpen = true"
      @clear="clearFilters"
    />

    <ViewCompetitionFilterDrawer
      v-model:open="filterOpen"
      :model-value="appliedFilters"
      @apply="applyFilters"
    />

    <ViewLeagueRegisterTeamDrawer
      v-model:open="registerOpen"
      :edition-id="registerEditionId"
      :registration-mode="registerMode"
      @registered="onTeamRegistered"
    />
  </div>
</template>

<script setup lang="ts">
import { useLeagueStore } from "~/store/league";
import type { SeriesFilterValue } from "~/components/view/competition/FilterDrawer.vue";
import type { RegisterTriggerPayload } from "~/components/view/competition/LeagueCard.vue";

const { isDesktop } = useViewport();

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
const registerMode = ref<"OPEN" | "APPROVAL_REQUIRED" | undefined>(undefined);
const mobileViewRef = ref<{ reload: () => void } | null>(null);
const desktopViewRef = ref<{ reload: () => void } | null>(null);

const openRegisterDrawer = (payload: RegisterTriggerPayload) => {
  registerEditionId.value = payload.editionId;
  registerMode.value = payload.registrationMode;
  registerOpen.value = true;
};

const onTeamRegistered = () => {
  desktopViewRef.value?.reload();
  mobileViewRef.value?.reload();
};
</script>
