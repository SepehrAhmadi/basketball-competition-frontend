<template>
  <div class="mt-2 px-3!">
    <!-- Top header bar -->
    <div class="flex justify-between items-center gap-2 mb-3">
      <Button
        variant="outline"
        size="sm"
        class="rounded-full gap-1.5 text-[11px] h-8 px-3 bg-card"
        aria-label="بازگشت به صفحه قبلی"
        @click="handleBack"
      >
        <icon-arrow-right class="w-3.5 h-3.5" />
        <span>بازگشت</span>
      </Button>

      <Button
        size="sm"
        variant="outline"
        class="relative bg-card"
        aria-label="فیلتر رده سنی"
        @click="filterOpen = true"
      >
        <icon-filter class="size-4" />
        فیلتر
        <span
          v-if="ageCategoryId !== null"
          class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
        />
      </Button>
    </div>

    <!-- Unified search bar -->
    <div class="relative mb-3">
      <icon-search
        class="absolute inset-s-3.5 top-1/2 -translate-y-1/2 size-4.5 text-gray-400 pointer-events-none"
      />
      <Input
        v-model="searchText"
        placeholder="جستجوی نام تیم یا باشگاه..."
        aria-label="جستجوی نام تیم یا باشگاه"
        class="ps-10 pe-10 h-11 rounded-full bg-card border-gray-200 dark:border-gray-700"
      />
      <Button
        v-if="searchText.trim() !== ''"
        type="button"
        variant="ghost"
        size="icon-sm"
        class="absolute inset-e-1.5 top-1/2 -translate-y-1/2 rounded-full text-gray-400"
        aria-label="پاک کردن جستجو"
        @click="clearSearch"
      >
        <icon-close class="size-4" />
      </Button>
    </div>

    <!-- Accordion search panel (Vue Transition) -->
    <Transition
      @before-enter="onAccordionBeforeEnter"
      @enter="onAccordionEnter"
      @after-enter="onAccordionAfterEnter"
      @before-leave="onAccordionBeforeLeave"
      @leave="onAccordionLeave"
      @after-leave="onAccordionAfterLeave"
    >
      <div v-if="isSearchActive" class="mb-3 overflow-hidden">
        <div
          class="rounded-3xl border border-gray-200 dark:border-gray-700 bg-card/60 p-3 flex flex-col gap-3"
        >
          <!-- Type chips inside search accordion -->
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                v-for="chip in typeChips"
                :key="`search-${chip.value}`"
                type="button"
                :aria-pressed="selectedType === chip.value"
                :class="
                  cn(
                    'shrink-0 rounded-full px-3 py-1 text-[10px] transition-colors whitespace-nowrap cursor-pointer',
                    selectedType === chip.value
                      ? 'bg-primary text-white font-semibold shadow-xs'
                      : 'bg-background border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
                  )
                "
                @click="selectType(chip.value)"
              >
                {{ chip.label }}
              </button>
            </div>

            <span
              v-if="meta && initialized && !isSearchWaiting"
              class="shrink-0 text-[10px] text-gray-500 dark:text-gray-300 tabular-nums"
            >
              {{ meta.total }} مورد
            </span>
          </div>

          <!-- Search loading -->
          <div
            v-if="(loading && page === 1) || isSearchWaiting"
            class="flex flex-col gap-2"
            aria-hidden="true"
          >
            <Card
              v-for="n in 3"
              :key="`dir-search-skel-${n}`"
              class="w-full shadow-xs! rounded-4xl py-3 px-1"
            >
              <CardContent class="px-3">
                <div class="w-full flex items-center gap-3">
                  <Skeleton class="w-15 h-15 rounded-full shrink-0" />
                  <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div class="flex items-center gap-2">
                      <Skeleton class="h-4 w-32 rounded-md" />
                      <Skeleton class="h-4 w-11 rounded-full" />
                    </div>
                    <Skeleton class="h-3.5 w-36 rounded-md" />
                  </div>
                  <Skeleton class="size-4 rounded-md shrink-0" />
                </div>
              </CardContent>
            </Card>
          </div>

          <!-- Search empty -->
          <div
            v-else-if="items.length === 0"
            class="flex flex-col justify-center items-center gap-2 py-6"
          >
            <icon-search class="size-7 text-gray-400" />
            <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
              نتیجه‌ای برای «{{ debouncedSearch }}» یافت نشد
            </div>
          </div>

          <!-- Search results list -->
          <InfiniteScroll
            v-else
            :has-more="hasMore"
            :loading="loading && page > 1"
            @load-more="loadMore"
          >
            <TransitionGroup
              tag="div"
              class="flex flex-col gap-2"
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <template
                v-for="item in items"
                :key="`search-${item.entityType}-${item.id}`"
              >
                <ViewDirectoryOrganizationCard
                  v-if="item.entityType === 'ORGANIZATION'"
                  :organization="item"
                />
                <ViewDirectoryTeamCard v-else :team="item" />
              </template>
            </TransitionGroup>
          </InfiniteScroll>
        </div>
      </div>
    </Transition>

    <!-- Default directory list (when search box is empty) -->
    <template v-if="!isSearchActive">
      <!-- Type chips -->
      <div class="flex items-center gap-2 mb-3 overflow-x-auto pb-0.5 no-scrollbar">
        <button
          v-for="chip in typeChips"
          :key="chip.value"
          type="button"
          :aria-pressed="selectedType === chip.value"
          :class="
            cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition-colors whitespace-nowrap cursor-pointer',
              selectedType === chip.value
                ? 'bg-primary text-white font-semibold shadow-xs'
                : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
            )
          "
          @click="selectType(chip.value)"
        >
          {{ chip.label }}
        </button>
      </div>

      <!-- Section label -->
      <div
        class="flex items-center justify-between gap-2 mb-2 px-1 text-[10px] text-gray-500 dark:text-gray-300"
      >
        <span>{{ sectionLabel }}</span>
        <span v-if="meta && initialized">{{ meta.total }} مورد</span>
      </div>

      <!-- Loading skeletons -->
      <div v-if="isFirstLoading" class="flex flex-col gap-2" aria-hidden="true">
        <Card
          v-for="n in 5"
          :key="`dir-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-3 px-1"
        >
          <CardContent class="px-3">
            <div class="w-full flex items-center gap-3">
              <Skeleton class="w-15 h-15 rounded-full shrink-0" />
              <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                <div class="flex items-center gap-2">
                  <Skeleton class="h-4 w-32 rounded-md" />
                  <Skeleton class="h-4 w-11 rounded-full" />
                </div>
                <Skeleton class="h-3.5 w-40 rounded-md" />
              </div>
              <Skeleton class="size-4 rounded-md shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Empty state -->
      <Card v-else-if="items.length === 0" class="w-full shadow-xs! rounded-4xl">
        <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
          <icon-building class="size-9 text-gray-500 dark:text-gray-300" />
          <div class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
            موردی یافت نشد
          </div>
          <Button
            v-if="hasActiveFilter"
            size="sm"
            variant="outline"
            aria-label="حذف فیلترها"
            @click="resetAllFilters"
          >
            حذف فیلترها
          </Button>
        </CardContent>
      </Card>

      <!-- Results list -->
      <InfiniteScroll
        v-else
        :has-more="hasMore"
        :loading="loading && page > 1"
        @load-more="loadMore"
      >
        <div class="flex flex-col gap-2">
          <template
            v-for="item in items"
            :key="`${item.entityType}-${item.id}`"
          >
            <ViewDirectoryOrganizationCard
              v-if="item.entityType === 'ORGANIZATION'"
              :organization="item"
            />
            <ViewDirectoryTeamCard v-else :team="item" />
          </template>
        </div>
      </InfiniteScroll>
    </template>

    <ViewDirectoryFilterDrawer
      v-model:open="filterOpen"
      :age-category-id="ageCategoryId"
      @apply="applyAgeCategoryFilter"
    />
  </div>
</template>

<script setup lang="ts">
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import { useDirectoryStore } from "~/store/directory";
import type { DirectoryMode, DirectoryQuery } from "~/store/directory/state";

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
    navigateTo("/");
  }
};

// Vue <Transition> hooks for smooth accordion expand/collapse
const onAccordionBeforeEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "0";
  htmlEl.style.opacity = "0";
};

const onAccordionEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.transition = "height 260ms ease, opacity 220ms ease";
  void htmlEl.offsetHeight;
  htmlEl.style.height = `${htmlEl.scrollHeight}px`;
  htmlEl.style.opacity = "1";
};

const onAccordionAfterEnter = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "";
  htmlEl.style.opacity = "";
  htmlEl.style.transition = "";
};

const onAccordionBeforeLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = `${htmlEl.scrollHeight}px`;
  htmlEl.style.opacity = "1";
};

const onAccordionLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.transition = "height 220ms ease, opacity 180ms ease";
  void htmlEl.offsetHeight;
  htmlEl.style.height = "0";
  htmlEl.style.opacity = "0";
};

const onAccordionAfterLeave = (el: Element) => {
  const htmlEl = el as HTMLElement;
  htmlEl.style.height = "";
  htmlEl.style.opacity = "";
  htmlEl.style.transition = "";
};

onMounted(() => {
  page.value = 1;
  load(1, false);
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
