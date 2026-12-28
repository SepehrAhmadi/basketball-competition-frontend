<template>
  <div class="mt-2 px-3! lg:px-0!">
    <LazyViewDirectoryDesktopView
      v-if="isDesktop"
      :search-text="searchText"
      :debounced-search="debouncedSearch"
      :selected-type="selectedType"
      :age-category-id="ageCategoryId"
      :type-chips="typeChips"
      :items="items"
      :meta="meta"
      :loading="loading"
      :initialized="initialized"
      :page="page"
      :has-more="hasMore"
      :is-search-active="isSearchActive"
      :is-search-waiting="isSearchWaiting"
      :is-first-loading="isFirstLoading"
      :has-active-filter="hasActiveFilter"
      :section-label="sectionLabel"
      @update:search-text="searchText = $event"
      @select-type="selectType"
      @open-filter="filterOpen = true"
      @clear-search="clearSearch"
      @reset-all-filters="resetAllFilters"
      @load-more="loadMore"
    />

    <ViewDirectoryMobileView
      v-else
      :search-text="searchText"
      :debounced-search="debouncedSearch"
      :selected-type="selectedType"
      :age-category-id="ageCategoryId"
      :type-chips="typeChips"
      :items="items"
      :meta="meta"
      :loading="loading"
      :initialized="initialized"
      :page="page"
      :has-more="hasMore"
      :is-search-active="isSearchActive"
      :is-search-waiting="isSearchWaiting"
      :is-first-loading="isFirstLoading"
      :has-active-filter="hasActiveFilter"
      :section-label="sectionLabel"
      @update:search-text="searchText = $event"
      @select-type="selectType"
      @open-filter="filterOpen = true"
      @clear-search="clearSearch"
      @reset-all-filters="resetAllFilters"
      @load-more="loadMore"
      @back="handleBack"
    />

    <ViewDirectoryFilterDrawer
      v-model:open="filterOpen"
      :age-category-id="ageCategoryId"
      @apply="applyAgeCategoryFilter"
    />
  </div>
</template>

<script setup lang="ts">
import { useDirectoryStore } from "~/store/directory";
import type { DirectoryMode, DirectoryQuery } from "~/store/directory/state";

const { isDesktop } = useViewport();
const router = useRouter();
const directoryStore = useDirectoryStore();
const { items, meta, loading, initialized } = storeToRefs(directoryStore);

const typeChips: Array<{ value: DirectoryMode; label: string }> = [
  { value: "all", label: "همه" },
  { value: "organization", label: "سازمان‌ها" },
  { value: "team", label: "تیم‌ها" },
];

const searchText = ref("");
const debouncedSearch = ref("");
const selectedType = ref<DirectoryMode>("all");
const ageCategoryId = ref<number | null>(null);
const filterOpen = ref(false);

const page = ref(1);
const pageSize = 10;

const isSearchActive = computed(() => searchText.value.trim() !== "");
const isSearchWaiting = computed(
  () => searchText.value.trim() !== debouncedSearch.value.trim(),
);

const hasMore = computed(
  () => items.value.length < (meta.value?.total ?? 0),
);

const isFirstLoading = computed(
  () => loading.value && (!initialized.value || page.value === 1),
);

const hasActiveFilter = computed(() =>
  Boolean(
    debouncedSearch.value.trim() !== "" ||
      selectedType.value !== "all" ||
      ageCategoryId.value !== null,
  ),
);

const sectionLabel = computed(() => {
  if (selectedType.value === "team" || ageCategoryId.value !== null) {
    return "تیم‌ها";
  }
  return "سازمان‌ها و باشگاه‌ها";
});

const buildQuery = (targetPage: number): DirectoryQuery => {
  const q = debouncedSearch.value.trim();

  if (selectedType.value === "organization") {
    return {
      q: q || null,
      type: "organization",
      page: targetPage,
      pageSize,
    };
  }

  if (selectedType.value === "team" || ageCategoryId.value !== null) {
    return {
      q: q || null,
      type: "team",
      ageCategoryId: ageCategoryId.value,
      page: targetPage,
      pageSize,
    };
  }

  if (!q) {
    return { page: targetPage, pageSize };
  }

  return {
    q,
    type: "all",
    page: targetPage,
    pageSize,
  };
};

const load = (targetPage: number, append = false) =>
  directoryStore.getDirectory(buildQuery(targetPage), append);

const loadMore = () => {
  if (loading.value || !hasMore.value) return;
  page.value += 1;
  load(page.value, true);
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchText, (nextVal) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedSearch.value = nextVal;
  }, 350);
});

watch([debouncedSearch, selectedType, ageCategoryId], () => {
  page.value = 1;
  load(1, false);
});

const selectType = (nextType: DirectoryMode) => {
  if (nextType === "organization") {
    ageCategoryId.value = null;
  }
  selectedType.value = nextType;
};

const applyAgeCategoryFilter = (nextAgeCategoryId: number | null) => {
  ageCategoryId.value = nextAgeCategoryId;
  if (nextAgeCategoryId !== null && selectedType.value === "organization") {
    selectedType.value = "team";
  }
  filterOpen.value = false;
};

const clearSearch = () => {
  searchText.value = "";
  debouncedSearch.value = "";
};

const resetAllFilters = () => {
  searchText.value = "";
  debouncedSearch.value = "";
  selectedType.value = "all";
  ageCategoryId.value = null;
};

const handleBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    navigateTo("/competitions");
  }
};

onMounted(() => {
  page.value = 1;
  load(1, false);
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
