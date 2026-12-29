<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import InfiniteScroll from "~/components/InfiniteScroll.vue";
import TablePageSize from "~/components/table/TablePageSize.vue";
import LeagueSeriesCard from "~/components/view/organizer/league-series/LeagueSeriesCard.vue";
import LeagueSeriesFormSheet from "~/components/view/organizer/league-series/LeagueSeriesFormSheet.vue";
import LeagueSeriesTable from "~/components/view/organizer/league-series/LeagueSeriesTable.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerLeagueSeriesStore } from "~/store/organizer/league-series";
import type {
  CreateOrganizerLeagueSeriesPayload,
  LeagueSeriesStatus,
  OrganizerLeagueSeriesItem,
  UpdateOrganizerLeagueSeriesPayload,
} from "~/store/organizer/league-series/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const seriesStore = useOrganizerLeagueSeriesStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canView = computed(() => hasPermission("league-series.view"));
const canCreate = computed(() => hasPermission("league-series.create"));
const canUpdate = computed(() => hasPermission("league-series.update"));
const canDelete = computed(() => hasPermission("league-series.delete"));
const canViewLeagues = computed(() => hasPermission("leagues.view"));

const DEFAULT_CARD_PAGE_SIZE = 10;

const viewMode = ref<"card" | "table">("card");
const page = ref(1);
const pageSize = ref(DEFAULT_CARD_PAGE_SIZE);
const searchInput = ref("");
const appliedSearch = ref("");
const selectedAgeCategoryId = ref<string>("ALL");
const selectedStatus = ref<"ALL" | LeagueSeriesStatus>("ALL");

const sheetOpen = ref(false);
const sheetMode = ref<"create" | "edit">("create");
const selectedSeries = ref<OrganizerLeagueSeriesItem | null>(null);
const loadingEditId = ref<number | null>(null);

const deleteDialogOpen = ref(false);
const deleteTarget = ref<OrganizerLeagueSeriesItem | null>(null);

const totalItems = computed(() => seriesStore.meta.total);
const activeAgeCategoryId = computed<number | null>(() =>
  selectedAgeCategoryId.value === "ALL"
    ? null
    : Number(selectedAgeCategoryId.value),
);
const activeStatus = computed<LeagueSeriesStatus | null>(() =>
  selectedStatus.value === "ALL" ? null : selectedStatus.value,
);
const isFiltered = computed(
  () =>
    appliedSearch.value.length > 0 ||
    activeAgeCategoryId.value !== null ||
    activeStatus.value !== null,
);

const statusLabelsMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {
    ACTIVE: "فعال",
    INACTIVE: "غیرفعال",
  };
  for (const opt of seriesStore.statusOptions) {
    map[opt.value] = opt.label;
  }
  return map;
});

const hasMoreCards = computed(
  () =>
    seriesStore.seriesList.length > 0 &&
    seriesStore.seriesList.length < totalItems.value,
);

let suppressQueryWatch = false;
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const clearSearchTimeout = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
    searchTimeout = null;
  }
};

const loadSeries = async (options?: { append?: boolean }) => {
  if (!workspaceStore.activeOrganizerId || !canView.value) return;
  const effectivePageSize =
    viewMode.value === "card" ? DEFAULT_CARD_PAGE_SIZE : pageSize.value;
  await seriesStore.fetchLeagueSeries({
    page: page.value,
    pageSize: effectivePageSize,
    search: appliedSearch.value || undefined,
    ageCategoryId: activeAgeCategoryId.value,
    status: activeStatus.value,
    organizerId: workspaceStore.activeOrganizerId,
    append: options?.append,
  });
};

const loadMoreCards = () => {
  if (
    viewMode.value !== "card" ||
    seriesStore.loading ||
    !hasMoreCards.value
  ) {
    return;
  }
  suppressQueryWatch = true;
  page.value += 1;
  void loadSeries({ append: true }).finally(() => {
    suppressQueryWatch = false;
  });
};

watch([page, pageSize, appliedSearch, selectedAgeCategoryId, selectedStatus], () => {
  if (suppressQueryWatch) return;
  void loadSeries();
});

watch(viewMode, (mode, prev) => {
  if (mode === prev) return;
  suppressQueryWatch = true;
  page.value = 1;
  if (mode === "card") {
    pageSize.value = DEFAULT_CARD_PAGE_SIZE;
  }
  nextTick(() => {
    suppressQueryWatch = false;
    void loadSeries();
  });
});

watch(searchInput, (value) => {
  clearSearchTimeout();
  const next = value.trim();
  if (next === appliedSearch.value) return;
  searchTimeout = setTimeout(() => {
    suppressQueryWatch = true;
    appliedSearch.value = next;
    page.value = 1;
    nextTick(() => {
      suppressQueryWatch = false;
      void loadSeries();
    });
  }, 300);
});

const clearSearch = () => {
  clearSearchTimeout();
  suppressQueryWatch = true;
  searchInput.value = "";
  appliedSearch.value = "";
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadSeries();
  });
};

const handleAgeCategoryChange = (value: unknown) => {
  const next =
    typeof value === "string" && value !== "ALL" && /^\d+$/.test(value)
      ? value
      : "ALL";
  if (selectedAgeCategoryId.value === next) return;
  suppressQueryWatch = true;
  selectedAgeCategoryId.value = next;
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadSeries();
  });
};

const handleStatusChange = (value: unknown) => {
  const next: "ALL" | LeagueSeriesStatus =
    value === "ACTIVE" || value === "INACTIVE" ? value : "ALL";
  if (selectedStatus.value === next) return;
  suppressQueryWatch = true;
  selectedStatus.value = next;
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadSeries();
  });
};

const handlePageSizeChange = (value: number) => {
  pageSize.value = value;
  page.value = 1;
};

const clearFilters = () => {
  clearSearchTimeout();
  suppressQueryWatch = true;
  searchInput.value = "";
  appliedSearch.value = "";
  selectedAgeCategoryId.value = "ALL";
  selectedStatus.value = "ALL";
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadSeries();
  });
};

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    clearSearchTimeout();
    suppressQueryWatch = true;
    page.value = 1;
    searchInput.value = "";
    appliedSearch.value = "";
    selectedAgeCategoryId.value = "ALL";
    selectedStatus.value = "ALL";
    sheetOpen.value = false;
    selectedSeries.value = null;
    loadingEditId.value = null;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    seriesStore.reset();
    nextTick(() => {
      suppressQueryWatch = false;
      if (id && canView.value) {
        void Promise.all([
          seriesStore.fetchAgeCategoryOptions(true, id),
          loadSeries(),
        ]);
      }
    });
  },
);

const openCreate = () => {
  if (!canCreate.value || isSuspended.value) return;
  sheetMode.value = "create";
  selectedSeries.value = null;
  seriesStore.seriesDetail = null;
  sheetOpen.value = true;
};

const openEdit = async (series: OrganizerLeagueSeriesItem) => {
  if (!canUpdate.value || isSuspended.value || loadingEditId.value !== null) {
    return;
  }
  sheetMode.value = "edit";
  selectedSeries.value = series;
  loadingEditId.value = series.id;
  sheetOpen.value = true;

  try {
    const detail = await seriesStore.fetchLeagueSeriesById(series.id);
    if (detail && selectedSeries.value?.id === series.id) {
      selectedSeries.value = detail;
    }
  } finally {
    if (loadingEditId.value === series.id) {
      loadingEditId.value = null;
    }
  }
};

const handleCreateSubmit = async (payload: CreateOrganizerLeagueSeriesPayload) => {
  const created = await seriesStore.createLeagueSeries(payload);
  if (!created) return;

  sheetOpen.value = false;
  if (page.value !== 1) {
    page.value = 1;
  } else {
    await loadSeries();
  }
};

const handleUpdateSubmit = async (payload: UpdateOrganizerLeagueSeriesPayload) => {
  if (!selectedSeries.value) return;
  const updated = await seriesStore.updateLeagueSeries(
    selectedSeries.value.id,
    payload,
  );
  if (!updated) return;

  sheetOpen.value = false;
  selectedSeries.value = null;
  if (viewMode.value === "card" && page.value !== 1) {
    page.value = 1;
  } else {
    await loadSeries();
  }
};

const handleToggleStatus = async (series: OrganizerLeagueSeriesItem) => {
  if (!canUpdate.value || isSuspended.value) return;
  const nextStatus: LeagueSeriesStatus =
    series.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  if (nextStatus === "INACTIVE" && series.statusLock) return;

  const updated = await seriesStore.updateLeagueSeriesStatus(
    series.id,
    nextStatus,
  );
  if (!updated) return;

  if (activeStatus.value && activeStatus.value !== updated.status) {
    if (viewMode.value === "card" && page.value !== 1) {
      page.value = 1;
    } else if (seriesStore.seriesList.length <= 1 && page.value > 1) {
      page.value -= 1;
    } else {
      await loadSeries();
    }
  }
};

const openDeleteDialog = (series: OrganizerLeagueSeriesItem) => {
  if (!canDelete.value || isSuspended.value || series.deleteLock) return;
  deleteTarget.value = series;
  deleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const ok = await seriesStore.deleteLeagueSeries(deleteTarget.value.id);
  if (!ok) return;

  deleteDialogOpen.value = false;
  deleteTarget.value = null;

  if (viewMode.value === "card") {
    if (page.value !== 1) {
      page.value = 1;
    } else {
      await loadSeries();
    }
    return;
  }

  if (seriesStore.seriesList.length <= 1 && page.value > 1) {
    page.value -= 1;
  } else {
    await loadSeries();
  }
};

onMounted(() => {
  if (!canView.value) return;
  void Promise.all([
    seriesStore.fetchAgeCategoryOptions(),
    seriesStore.fetchStatusOptions(),
    loadSeries(),
  ]);
});

onBeforeUnmount(() => {
  clearSearchTimeout();
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- No Permission State -->
    <Card v-if="!canView" class="gap-0 rounded-4xl py-0 shadow-xs!">
      <CardContent
        class="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <h2 class="text-sm font-bold text-foreground">
          دسترسی به مدیریت سری لیگ‌ها ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت سری لیگ‌های این برگزارکننده، با مالک فضای کاری
          تماس بگیرید.
        </p>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full px-5 text-xs"
        >
          <NuxtLink to="/panel/organizer/settings">
            بازگشت به تنظیمات برگزارکننده
          </NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Suspended Alert -->
      <Alert
        v-if="isSuspended"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          برگزارکننده معلق است
        </AlertTitle>
        <AlertDescription
          class="text-[11px] leading-5 text-amber-800 dark:text-amber-300"
        >
          در حالت تعلیق امکان ایجاد، ویرایش، تغییر وضعیت یا حذف سری لیگ‌ها
          غیرفعال است.
        </AlertDescription>
      </Alert>

      <!-- Toolbar Card -->
      <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-cup class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-foreground">سری لیگ‌ها</h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ totalItems }} سری
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                سری لیگ‌های اختصاصی برگزارکننده را تعریف و لوگو و وضعیت آن‌ها
                را مدیریت کنید.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Page Size (Table mode only) -->
            <TablePageSize
              v-if="viewMode === 'table'"
              :model-value="pageSize"
              @update:model-value="handlePageSizeChange"
            />

            <!-- View Mode Switcher (Card Default / Table) -->
            <div
              class="inline-flex items-center rounded-full border border-border bg-muted/50 p-0.5"
              role="group"
              aria-label="نحوه نمایش"
            >
              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
                :class="
                  viewMode === 'card'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                "
                :aria-pressed="viewMode === 'card'"
                @click="viewMode = 'card'"
              >
                <svg
                  class="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>کارت</span>
              </button>

              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
                :class="
                  viewMode === 'table'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                "
                :aria-pressed="viewMode === 'table'"
                @click="viewMode = 'table'"
              >
                <svg
                  class="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <line x1="9" y1="10" x2="9" y2="20" />
                </svg>
                <span>جدول</span>
              </button>
            </div>

            <!-- Add Series Button -->
            <Button
              v-if="canCreate"
              type="button"
              size="sm"
              :disabled="isSuspended"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>افزودن سری لیگ</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- Filters Bar: standard filters starting from the right (start in RTL) -->
      <div class="flex flex-wrap items-center justify-start gap-2.5">
        <div class="relative w-full sm:w-64">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="searchInput"
            type="text"
            placeholder="جستجوی نام سری لیگ..."
            aria-label="جستجوی نام سری لیگ"
            class="h-9 rounded-xl bg-card pr-9 pl-8 text-xs shadow-xs"
          />
          <button
            v-if="searchInput"
            type="button"
            class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="پاک کردن جستجو"
            @click="clearSearch"
          >
            <icon-close class="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <Select
          :model-value="selectedAgeCategoryId"
          @update:model-value="handleAgeCategoryChange"
        >
          <SelectTrigger
            size="sm"
            class="h-9 min-w-[160px] rounded-xl bg-card px-3.5 text-xs shadow-xs"
            aria-label="فیلتر رده سنی"
          >
            <SelectValue placeholder="همه رده‌های سنی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه رده‌های سنی</SelectItem>
            <SelectItem
              v-for="cat in seriesStore.ageCategoryOptions"
              :key="cat.value"
              :value="String(cat.value)"
              class="text-xs"
            >
              {{ cat.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="selectedStatus"
          @update:model-value="handleStatusChange"
        >
          <SelectTrigger
            size="sm"
            class="h-9 min-w-[140px] rounded-xl bg-card px-3.5 text-xs shadow-xs"
            aria-label="فیلتر وضعیت سری لیگ"
          >
            <SelectValue placeholder="همه وضعیت‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه وضعیت‌ها</SelectItem>
            <SelectItem
              v-for="opt in seriesStore.statusOptions"
              :key="opt.value"
              :value="opt.value"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          v-if="isFiltered"
          type="button"
          variant="outline"
          size="sm"
          class="h-9 cursor-pointer rounded-full bg-card px-4 text-xs shadow-xs"
          @click="clearFilters"
        >
          حذف فیلترها
        </Button>
      </div>

      <!-- CARD VIEW (Default) -->
      <template v-if="viewMode === 'card'">
        <!-- Loading Skeletons -->
        <div
          v-if="seriesStore.loading && seriesStore.seriesList.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`series-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex items-center gap-2">
                    <Skeleton class="h-4 w-28 rounded-md" />
                    <Skeleton class="h-5 w-14 rounded-full" />
                  </div>
                </div>
                <div class="flex items-center gap-1.5">
                  <Skeleton class="size-8 rounded-full" />
                  <Skeleton class="size-8 rounded-full" />
                  <Skeleton class="size-8 rounded-full" />
                </div>
              </div>
              <Skeleton class="h-10 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </div>

        <!-- Empty State -->
        <Card
          v-else-if="seriesStore.seriesList.length === 0"
          class="gap-0 rounded-4xl py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 p-10 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-cup class="size-6" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <h3 class="text-sm font-bold text-foreground">
                سری لیگی یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با فیلترها یا عبارت جستجوی فعلی هیچ سری لیگی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilters"
              >
                حذف فیلترها
              </Button>
            </template>

            <template v-else>
              <h3 class="text-sm font-bold text-foreground">
                هنوز سری لیگی تعریف نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                برای ایجاد دوره‌های لیگ و مدیریت مسابقات، ابتدا اولین سری لیگ
                برگزارکننده خود را ثبت کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن سری لیگ</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <!-- Series Card Grid + InfiniteScroll -->
        <InfiniteScroll
          v-else
          :has-more="hasMoreCards"
          :loading="seriesStore.loading"
          :show-end-message="
            seriesStore.seriesList.length > DEFAULT_CARD_PAGE_SIZE
          "
          end-text="همه سری لیگ‌ها نمایش داده شد."
          @load-more="loadMoreCards"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <LeagueSeriesCard
              v-for="item in seriesStore.seriesList"
              :key="item.id"
              :series="item"
              :can-update="canUpdate"
              :can-delete="canDelete"
              :can-view-leagues="canViewLeagues"
              :is-suspended="isSuspended"
              :status-label="statusLabelsMap[item.status]"
              :toggling-status="seriesStore.togglingStatusId === item.id"
              :loading-edit="loadingEditId === item.id"
              :deleting="seriesStore.deletingId === item.id"
              @toggle-status="handleToggleStatus"
              @edit="openEdit"
              @delete="openDeleteDialog"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- TABLE VIEW -->
      <LeagueSeriesTable
        v-else
        v-model:page="page"
        v-model:items-per-page="pageSize"
        :items="seriesStore.seriesList"
        :items-length="totalItems"
        :loading="seriesStore.loading"
        :can-update="canUpdate"
        :can-delete="canDelete"
        :can-view-leagues="canViewLeagues"
        :is-suspended="isSuspended"
        :status-labels="statusLabelsMap"
        :toggling-status-id="seriesStore.togglingStatusId"
        :loading-edit-id="loadingEditId"
        :deleting-id="seriesStore.deletingId"
        @toggle-status="handleToggleStatus"
        @edit="openEdit"
        @delete="openDeleteDialog"
      >
        <template #no-data>
          <div class="flex flex-col items-center justify-center gap-3 text-center">
            <div
              class="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-cup class="size-5" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <div class="text-sm font-bold text-foreground">
                سری لیگی یافت نشد
              </div>
              <p class="text-xs text-muted-foreground">
                با فیلترها یا عبارت جستجوی فعلی هیچ سری لیگی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilters"
              >
                حذف فیلترها
              </Button>
            </template>

            <template v-else>
              <div class="text-sm font-bold text-foreground">
                هنوز سری لیگی تعریف نشده است
              </div>
              <p class="text-xs text-muted-foreground">
                برای شروع، اولین سری لیگ خود را ایجاد کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن سری لیگ</span>
              </Button>
            </template>
          </div>
        </template>
      </LeagueSeriesTable>

      <!-- Create / Edit Sheet -->
      <LeagueSeriesFormSheet
        v-model:open="sheetOpen"
        :mode="sheetMode"
        :series="selectedSeries"
        :age-category-options="seriesStore.ageCategoryOptions"
        :default-age-category-id="activeAgeCategoryId"
        :detail-loading="seriesStore.detailLoading"
        :submitting="seriesStore.submitting"
        @submit-create="handleCreateSubmit"
        @submit-update="handleUpdateSubmit"
      />

      <!-- Delete Confirmation Dialog -->
      <AlertDialog v-model:open="deleteDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف سری لیگ</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف سری لیگ «{{ deleteTarget?.name }}» مطمئن هستید؟ این
              عملیات قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(seriesStore.deletingId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
              :disabled="Boolean(seriesStore.deletingId)"
              @click.prevent="confirmDelete"
            >
              <Spinner v-if="seriesStore.deletingId" class="size-3.5" />
              <span v-else>بله، حذف شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>
  </div>
</template>
