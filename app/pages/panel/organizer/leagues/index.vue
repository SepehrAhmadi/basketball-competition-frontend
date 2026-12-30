<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ConfirmDialog from "~/components/ConfirmDialog.vue";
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
import LeagueEditionCard from "~/components/view/organizer/leagues/LeagueEditionCard.vue";
import LeagueEditionFormSheet from "~/components/view/organizer/leagues/LeagueEditionFormSheet.vue";
import LeagueEditionStatusDialog from "~/components/view/organizer/leagues/LeagueEditionStatusDialog.vue";
import LeagueEditionTable from "~/components/view/organizer/leagues/LeagueEditionTable.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useOrganizerLeaguesStore } from "~/store/organizer/leagues";
import type {
  CreateOrganizerLeagueEditionPayload,
  CutoffPreviewResult,
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
  UpdateOrganizerLeagueEditionPayload,
  UpdateOrganizerLeagueFormatPayload,
} from "~/store/organizer/leagues/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const route = useRoute();
const router = useRouter();
const dropdownStore = useDropdownStore();
const workspaceStore = useOrganizerWorkspaceStore();
const leaguesStore = useOrganizerLeaguesStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canView = computed(() => hasPermission("leagues.view"));
const canCreate = computed(() => hasPermission("leagues.create"));
const canUpdate = computed(() => hasPermission("leagues.update"));
const canDelete = computed(() => hasPermission("leagues.delete"));
const canViewTeams = computed(() => hasPermission("league-teams.view"));
const canViewCompetition = computed(() => hasPermission("competition.view"));
const canViewRegistrations = computed(() =>
  hasPermission("league-registrations.view"),
);
const canManageCutoffs = computed(() =>
  hasPermission("age-category-cutoffs.view"),
);

const DEFAULT_CARD_PAGE_SIZE = 10;
const VALID_STATUSES: LeagueEditionStatus[] = [
  "INACTIVE",
  "REGISTRATION",
  "ACTIVE",
  "FINISHED",
];

// ── View & Pagination State ──────────────────────────────────────────────────
const viewMode = ref<"card" | "table">("card");
const page = ref(1);
const pageSize = ref(DEFAULT_CARD_PAGE_SIZE);

// ── Filters ──────────────────────────────────────────────────────────────────
const searchInput = ref("");
const appliedSearch = ref("");
const selectedStatus = ref<"ALL" | LeagueEditionStatus>("ALL");
const selectedSeasonId = ref<string>("ALL");
const selectedSeriesId = ref<string>("ALL");
const selectedAgeCategoryId = ref<string>("ALL");

// ── Form Sheet State ─────────────────────────────────────────────────────────
const sheetOpen = ref(false);
const sheetMode = ref<"create" | "edit" | "view">("create");
const sheetInitialTab = ref<"league" | "format">("league");
const selectedEdition = ref<OrganizerLeagueEditionItem | null>(null);
const loadingEditId = ref<number | null>(null);
const formatLoadedForId = ref<number | null>(null);

const cutoffPreview = ref<CutoffPreviewResult>(null);
const cutoffChecked = ref(false);

// ── Status Dialog State ──────────────────────────────────────────────────────
const statusDialogOpen = ref(false);
const statusDialogLoading = ref(false);
const statusTarget = ref<OrganizerLeagueEditionItem | null>(null);
const loadingStatusId = ref<number | null>(null);

// ── Delete Dialog State ──────────────────────────────────────────────────────
const deleteDialogOpen = ref(false);
const deleteTarget = ref<OrganizerLeagueEditionItem | null>(null);

// ── Derived Values ───────────────────────────────────────────────────────────
const totalItems = computed(() => leaguesStore.meta.total);

const activeStatus = computed<LeagueEditionStatus | null>(() =>
  selectedStatus.value === "ALL" ? null : selectedStatus.value,
);
const activeSeasonId = computed<number | null>(() =>
  selectedSeasonId.value === "ALL" ? null : Number(selectedSeasonId.value),
);
const activeSeriesId = computed<number | null>(() =>
  selectedSeriesId.value === "ALL" ? null : Number(selectedSeriesId.value),
);
const activeAgeCategoryId = computed<number | null>(() =>
  selectedAgeCategoryId.value === "ALL"
    ? null
    : Number(selectedAgeCategoryId.value),
);

const isFiltered = computed(
  () =>
    appliedSearch.value.length > 0 ||
    activeStatus.value !== null ||
    activeSeasonId.value !== null ||
    activeSeriesId.value !== null ||
    activeAgeCategoryId.value !== null,
);

const statusLabelsMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {
    INACTIVE: "غیرفعال",
    REGISTRATION: "در حال ثبت‌نام",
    ACTIVE: "در جریان",
    FINISHED: "تمام‌شده",
  };
  for (const opt of dropdownStore.leagueStatusOptions) {
    map[opt.value] = opt.label;
  }
  return map;
});

const formatLabelsMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {
    GROUPS_KNOCKOUT: "گروهی + حذفی",
    SINGLE_GROUP_KNOCKOUT: "تک‌گروه + حذفی",
    KNOCKOUT_ONLY: "فقط حذفی",
  };
  for (const opt of dropdownStore.leagueFormatOptions) {
    map[opt.value] = opt.label;
  }
  return map;
});

const groupRoundTypeLabelsMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {
    ONE_ROUND: "یک‌دوره (همه با همه)",
    DOUBLE_ROUND: "رفت و برگشت",
  };
  for (const opt of dropdownStore.groupRoundTypeOptions) {
    map[opt.value] = opt.label;
  }
  return map;
});

const hasMoreCards = computed(
  () =>
    leaguesStore.leagueList.length > 0 &&
    leaguesStore.leagueList.length < totalItems.value,
);

// ── Loading & Query Watchers ─────────────────────────────────────────────────
let suppressQueryWatch = false;
let searchTimeout: ReturnType<typeof setTimeout> | null = null;
let cutoffToken = 0;

const clearSearchTimeout = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
    searchTimeout = null;
  }
};

const loadLeagues = async (options?: { append?: boolean }) => {
  if (!workspaceStore.activeOrganizerId || !canView.value) return;
  const effectivePageSize =
    viewMode.value === "card" ? DEFAULT_CARD_PAGE_SIZE : pageSize.value;
  await leaguesStore.fetchLeagues({
    page: page.value,
    pageSize: effectivePageSize,
    search: appliedSearch.value || undefined,
    status: activeStatus.value,
    seasonId: activeSeasonId.value,
    seriesId: activeSeriesId.value,
    ageCategoryId: activeAgeCategoryId.value,
    organizerId: workspaceStore.activeOrganizerId,
    append: options?.append,
  });
};

const loadMoreCards = () => {
  if (viewMode.value !== "card" || leaguesStore.loading || !hasMoreCards.value) {
    return;
  }
  suppressQueryWatch = true;
  page.value += 1;
  void loadLeagues({ append: true }).finally(() => {
    suppressQueryWatch = false;
  });
};

watch(
  [
    page,
    pageSize,
    appliedSearch,
    selectedStatus,
    selectedSeasonId,
    selectedSeriesId,
    selectedAgeCategoryId,
  ],
  () => {
    if (suppressQueryWatch) return;
    void loadLeagues();
  },
);

watch(viewMode, (mode, prev) => {
  if (mode === prev) return;
  suppressQueryWatch = true;
  page.value = 1;
  if (mode === "card") {
    pageSize.value = DEFAULT_CARD_PAGE_SIZE;
  }
  nextTick(() => {
    suppressQueryWatch = false;
    void loadLeagues();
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
      void loadLeagues();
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
    void loadLeagues();
  });
};

const handleStatusFilterChange = (value: unknown) => {
  const next: "ALL" | LeagueEditionStatus =
    typeof value === "string" &&
    VALID_STATUSES.includes(value as LeagueEditionStatus)
      ? (value as LeagueEditionStatus)
      : "ALL";
  if (selectedStatus.value === next) return;
  suppressQueryWatch = true;
  selectedStatus.value = next;
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadLeagues();
  });
};

const handleNumericFilterChange = (
  field: "season" | "series" | "ageCategory",
  value: unknown,
) => {
  const target =
    field === "season"
      ? selectedSeasonId
      : field === "series"
        ? selectedSeriesId
        : selectedAgeCategoryId;
  const next =
    typeof value === "string" && value !== "ALL" && /^\d+$/.test(value)
      ? value
      : "ALL";
  if (target.value === next) return;
  suppressQueryWatch = true;
  target.value = next;
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadLeagues();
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
  selectedStatus.value = "ALL";
  selectedSeasonId.value = "ALL";
  selectedSeriesId.value = "ALL";
  selectedAgeCategoryId.value = "ALL";
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadLeagues();
  });
};

// ── Workspace Switch Reset ───────────────────────────────────────────────────
watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    clearSearchTimeout();
    cutoffToken += 1;
    suppressQueryWatch = true;
    page.value = 1;
    searchInput.value = "";
    appliedSearch.value = "";
    selectedStatus.value = "ALL";
    selectedSeasonId.value = "ALL";
    selectedSeriesId.value = "ALL";
    selectedAgeCategoryId.value = "ALL";

    sheetOpen.value = false;
    selectedEdition.value = null;
    loadingEditId.value = null;
    formatLoadedForId.value = null;
    cutoffPreview.value = null;
    cutoffChecked.value = false;

    statusDialogOpen.value = false;
    statusDialogLoading.value = false;
    statusTarget.value = null;
    loadingStatusId.value = null;

    deleteDialogOpen.value = false;
    deleteTarget.value = null;

    leaguesStore.reset();
    dropdownStore.resetOrganizerFormLeagueSeries();

    nextTick(() => {
      suppressQueryWatch = false;
      if (id && canView.value) {
        void Promise.all([
          dropdownStore.fetchOrganizerLeagueDropdowns(true, id),
          loadLeagues(),
        ]);
      }
    });
  },
);

// ── Create / Edit / View Sheet Handlers ──────────────────────────────────────
const resetCutoffPreview = () => {
  cutoffToken += 1;
  cutoffPreview.value = null;
  cutoffChecked.value = false;
};

const openCreate = () => {
  if (!canCreate.value || isSuspended.value) return;
  sheetMode.value = "create";
  sheetInitialTab.value = "league";
  selectedEdition.value = null;
  formatLoadedForId.value = null;
  leaguesStore.leagueDetail = null;
  leaguesStore.resetFormat();
  dropdownStore.resetOrganizerFormLeagueSeries();
  resetCutoffPreview();
  sheetOpen.value = true;
};

const loadFormatForEdition = async (editionId: number) => {
  if (formatLoadedForId.value === editionId && leaguesStore.formatDetail) {
    return;
  }
  const detail = await leaguesStore.fetchLeagueFormat(editionId);
  if (detail && selectedEdition.value?.id === editionId) {
    formatLoadedForId.value = editionId;
  }
};

const openEditionById = async (
  editionId: number,
  options?: { initialTab?: "league" | "format"; seedItem?: OrganizerLeagueEditionItem | null },
) => {
  if (loadingEditId.value !== null) return;
  sheetMode.value = !canUpdate.value || isSuspended.value ? "view" : "edit";
  sheetInitialTab.value = options?.initialTab ?? "league";
  selectedEdition.value = options?.seedItem ?? null;
  formatLoadedForId.value = null;
  leaguesStore.resetFormat();
  resetCutoffPreview();
  loadingEditId.value = editionId;
  sheetOpen.value = true;

  try {
    const detailPromise = leaguesStore.fetchLeagueById(editionId);
    const formatPromise =
      options?.initialTab === "format"
        ? leaguesStore.fetchLeagueFormat(editionId)
        : Promise.resolve(null);

    const [detail, format] = await Promise.all([detailPromise, formatPromise]);
    if (detail) {
      selectedEdition.value = detail;
    } else if (!options?.seedItem) {
      sheetOpen.value = false;
    }
    if (format && detail?.id === editionId) {
      formatLoadedForId.value = editionId;
    }
  } finally {
    if (loadingEditId.value === editionId) {
      loadingEditId.value = null;
    }
  }
};

const openEdit = (edition: OrganizerLeagueEditionItem) => {
  void openEditionById(edition.id, { seedItem: edition });
};

const handleAgeCategoryChange = async (ageCategoryId: number | null) => {
  dropdownStore.resetOrganizerFormLeagueSeries();
  if (!ageCategoryId) return;
  await dropdownStore.fetchOrganizerFormLeagueSeriesOptions(ageCategoryId);
};

const handleCutoffQueryChange = async (payload: {
  ageCategoryId: number | null;
  seasonId: number | null;
}) => {
  const token = ++cutoffToken;
  cutoffPreview.value = null;
  cutoffChecked.value = false;

  if (!payload.ageCategoryId || !payload.seasonId) return;

  const result = await leaguesStore.fetchCutoffPreview(
    payload.ageCategoryId,
    payload.seasonId,
  );
  if (token !== cutoffToken) return;
  cutoffPreview.value = result;
  cutoffChecked.value = true;
};

const handleSheetTabChange = (tab: "league" | "format") => {
  if (tab === "format" && selectedEdition.value) {
    void loadFormatForEdition(selectedEdition.value.id);
  }
};

const handleCreateSubmit = async (
  payload: CreateOrganizerLeagueEditionPayload,
) => {
  const created = await leaguesStore.createLeague(payload);
  if (!created) return;

  sheetOpen.value = false;
  resetCutoffPreview();
  if (page.value !== 1) {
    page.value = 1;
  } else {
    await loadLeagues();
  }
};

const handleUpdateSubmit = async (
  payload: UpdateOrganizerLeagueEditionPayload,
) => {
  if (!selectedEdition.value) return;
  const updated = await leaguesStore.updateLeague(
    selectedEdition.value.id,
    payload,
  );
  if (!updated) return;

  sheetOpen.value = false;
  selectedEdition.value = null;
  if (viewMode.value === "card" && page.value !== 1) {
    page.value = 1;
  } else {
    await loadLeagues();
  }
};

const handleSaveFormat = async (
  payload: UpdateOrganizerLeagueFormatPayload,
) => {
  if (!selectedEdition.value) return;
  const saved = await leaguesStore.updateLeagueFormat(
    selectedEdition.value.id,
    payload,
  );
  if (!saved) return;
  sheetOpen.value = false;
  formatLoadedForId.value = selectedEdition.value.id;
  await loadLeagues();
};

// ── Status Dialog Handlers ───────────────────────────────────────────────────
const openStatusDialog = async (edition: OrganizerLeagueEditionItem) => {
  if (!canUpdate.value || isSuspended.value || loadingStatusId.value !== null) {
    return;
  }
  loadingStatusId.value = edition.id;
  statusDialogOpen.value = true;
  statusDialogLoading.value = true;
  statusTarget.value = null;

  try {
    const detail = await leaguesStore.fetchLeagueById(edition.id, {
      silent: true,
    });
    if (detail) {
      statusTarget.value = detail;
    } else {
      statusDialogOpen.value = false;
    }
  } finally {
    statusDialogLoading.value = false;
    if (loadingStatusId.value === edition.id) {
      loadingStatusId.value = null;
    }
  }
};

const handleStatusConfirm = async (nextStatus: LeagueEditionStatus) => {
  if (!statusTarget.value) return;
  const updated = await leaguesStore.updateLeagueStatus(
    statusTarget.value.id,
    nextStatus,
  );
  if (!updated) return;

  statusDialogOpen.value = false;
  statusTarget.value = null;

  if (activeStatus.value && activeStatus.value !== updated.status) {
    if (viewMode.value === "card" && page.value !== 1) {
      page.value = 1;
    } else if (leaguesStore.leagueList.length <= 1 && page.value > 1) {
      page.value -= 1;
    } else {
      await loadLeagues();
    }
  }
};

// ── Delete Dialog Handlers ───────────────────────────────────────────────────
const openDeleteDialog = (edition: OrganizerLeagueEditionItem) => {
  if (!canDelete.value || isSuspended.value || edition.deleteLock) return;
  deleteTarget.value = edition;
  deleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const ok = await leaguesStore.deleteLeague(deleteTarget.value.id);
  if (!ok) return;

  deleteDialogOpen.value = false;
  deleteTarget.value = null;

  if (viewMode.value === "card") {
    if (page.value !== 1) {
      page.value = 1;
    } else {
      await loadLeagues();
    }
    return;
  }

  if (leaguesStore.leagueList.length <= 1 && page.value > 1) {
    page.value -= 1;
  } else {
    await loadLeagues();
  }
};

// ── Init & Route Query Hydration ─────────────────────────────────────────────
onMounted(() => {
  if (!canView.value) return;

  suppressQueryWatch = true;
  const querySeriesId = Number(route.query.seriesId);
  if (Number.isInteger(querySeriesId) && querySeriesId > 0) {
    selectedSeriesId.value = String(querySeriesId);
  }
  const querySeasonId = Number(route.query.seasonId);
  if (Number.isInteger(querySeasonId) && querySeasonId > 0) {
    selectedSeasonId.value = String(querySeasonId);
  }
  nextTick(() => {
    suppressQueryWatch = false;
  });

  void Promise.all([
    dropdownStore.fetchOrganizerLeagueDropdowns(),
    loadLeagues(),
  ]);

  if (route.query.editLeagueId) {
    const editLeagueId = Number(route.query.editLeagueId);
    const initialTab: "league" | "format" =
      route.query.tab === "format" ? "format" : "league";

    if (Number.isInteger(editLeagueId) && editLeagueId > 0) {
      void openEditionById(editLeagueId, { initialTab });
    }

    const cleanedQuery = { ...route.query };
    delete cleanedQuery.editLeagueId;
    delete cleanedQuery.tab;
    void router.replace({ query: cleanedQuery });
  }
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
          دسترسی به مدیریت دوره‌های لیگ ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت دوره‌های لیگ این برگزارکننده، با مالک فضای کاری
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
          در حالت تعلیق امکان ایجاد، ویرایش، تغییر وضعیت یا حذف دوره‌های لیگ
          غیرفعال است و فقط مشاهده اطلاعات ممکن خواهد بود.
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
                <h2 class="text-base font-bold text-foreground">دوره‌های لیگ</h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ totalItems }} دوره
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                دوره‌های لیگ، بازه برگزاری، ظرفیت تیم‌ها و ساختار مسابقات را
                مدیریت کنید.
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
              class="inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-muted p-1"
              role="group"
              aria-label="نحوه نمایش"
            >
              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs transition-all"
                :class="
                  viewMode === 'card'
                    ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                    : 'font-medium text-foreground/70 hover:bg-background/70 hover:text-foreground'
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
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs transition-all"
                :class="
                  viewMode === 'table'
                    ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                    : 'font-medium text-foreground/70 hover:bg-background/70 hover:text-foreground'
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

            <!-- Add Edition Button -->
            <Button
              v-if="canCreate"
              type="button"
              size="sm"
              :disabled="isSuspended"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>افزودن دوره</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- Filters Bar: standard filters starting from the right (start in RTL) -->
      <div
        class="grid grid-cols-2 items-center gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-start"
      >
        <div class="relative col-span-2 w-full sm:w-60">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="searchInput"
            type="text"
            placeholder="جستجوی نام لیگ..."
            aria-label="جستجوی نام لیگ"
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
          :model-value="selectedStatus"
          @update:model-value="handleStatusFilterChange"
        >
          <SelectTrigger
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3.5 text-xs shadow-xs sm:w-auto sm:min-w-[140px]"
            aria-label="فیلتر وضعیت دوره"
          >
            <SelectValue placeholder="همه وضعیت‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه وضعیت‌ها</SelectItem>
            <SelectItem
              v-for="opt in dropdownStore.leagueStatusOptions"
              :key="opt.value"
              :value="opt.value"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="selectedSeasonId"
          @update:model-value="handleNumericFilterChange('season', $event)"
        >
          <SelectTrigger
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3.5 text-xs shadow-xs sm:w-auto sm:min-w-[145px]"
            aria-label="فیلتر فصل"
          >
            <SelectValue placeholder="همه فصل‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه فصل‌ها</SelectItem>
            <SelectItem
              v-for="season in dropdownStore.organizerSeasonOptions"
              :key="season.value"
              :value="String(season.value)"
              class="text-xs"
            >
              {{ season.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="selectedSeriesId"
          @update:model-value="handleNumericFilterChange('series', $event)"
        >
          <SelectTrigger
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3.5 text-xs shadow-xs sm:w-auto sm:min-w-[155px]"
            aria-label="فیلتر سری لیگ"
          >
            <SelectValue placeholder="همه سری‌های لیگ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه سری‌های لیگ</SelectItem>
            <SelectItem
              v-for="s in dropdownStore.organizerLeagueSeriesOptions"
              :key="s.value"
              :value="String(s.value)"
              class="text-xs"
            >
              {{ s.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="selectedAgeCategoryId"
          @update:model-value="
            handleNumericFilterChange('ageCategory', $event)
          "
        >
          <SelectTrigger
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3.5 text-xs shadow-xs sm:w-auto sm:min-w-[150px]"
            aria-label="فیلتر رده سنی"
          >
            <SelectValue placeholder="همه رده‌های سنی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه رده‌های سنی</SelectItem>
            <SelectItem
              v-for="cat in dropdownStore.organizerAgeCategoryOptions"
              :key="cat.value"
              :value="String(cat.value)"
              class="text-xs"
            >
              {{ cat.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          v-if="isFiltered"
          type="button"
          variant="outline"
          size="sm"
          class="col-span-2 h-9 w-full cursor-pointer rounded-full bg-card px-4 text-xs shadow-xs sm:w-auto"
          @click="clearFilters"
        >
          حذف فیلترها
        </Button>
      </div>

      <!-- CARD VIEW (Default) -->
      <template v-if="viewMode === 'card'">
        <!-- Loading Skeletons -->
        <div
          v-if="leaguesStore.loading && leaguesStore.leagueList.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`league-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex flex-col gap-2">
                    <div class="flex items-center gap-2">
                      <Skeleton class="h-4 w-28 rounded-md" />
                      <Skeleton class="h-5 w-16 rounded-full" />
                    </div>
                    <Skeleton class="h-3 w-36 rounded-md" />
                  </div>
                </div>
                <div class="flex items-center gap-1.5">
                  <Skeleton class="size-8 rounded-full" />
                  <Skeleton class="size-8 rounded-full" />
                  <Skeleton class="size-8 rounded-full" />
                </div>
              </div>
              <Skeleton class="h-14 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </div>

        <!-- Empty State -->
        <Card
          v-else-if="leaguesStore.leagueList.length === 0"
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
                دوره لیگی یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با فیلترها یا عبارت جستجوی فعلی هیچ دوره لیگی ثبت نشده است.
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
                هنوز دوره لیگی تعریف نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                برای شروع ثبت‌نام تیم‌ها و برگزاری مسابقات، اولین دوره لیگ خود
                را ایجاد کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن دوره</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <!-- League Edition Card Grid + InfiniteScroll -->
        <InfiniteScroll
          v-else
          :has-more="hasMoreCards"
          :loading="leaguesStore.loading"
          :show-end-message="
            leaguesStore.leagueList.length > DEFAULT_CARD_PAGE_SIZE
          "
          end-text="همه دوره‌های لیگ نمایش داده شد."
          @load-more="loadMoreCards"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <LeagueEditionCard
              v-for="item in leaguesStore.leagueList"
              :key="item.id"
              :edition="item"
              :can-update="canUpdate"
              :can-delete="canDelete"
              :can-view-teams="canViewTeams"
              :can-view-competition="canViewCompetition"
              :can-view-registrations="canViewRegistrations"
              :is-suspended="isSuspended"
              :status-label="statusLabelsMap[item.status]"
              :format-label="item.format ? (formatLabelsMap[item.format] ?? item.format) : ''"
              :group-round-type-label="
                item.groupRoundType
                  ? (groupRoundTypeLabelsMap[item.groupRoundType] ??
                    item.groupRoundType)
                  : ''
              "
              :updating-status="
                loadingStatusId === item.id ||
                leaguesStore.updatingStatusId === item.id
              "
              :loading-edit="loadingEditId === item.id"
              :deleting="leaguesStore.deletingId === item.id"
              @open-status="openStatusDialog"
              @edit="openEdit"
              @delete="openDeleteDialog"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- TABLE VIEW -->
      <LeagueEditionTable
        v-else
        v-model:page="page"
        v-model:items-per-page="pageSize"
        :items="leaguesStore.leagueList"
        :items-length="totalItems"
        :loading="leaguesStore.loading"
        :can-update="canUpdate"
        :can-delete="canDelete"
        :can-view-teams="canViewTeams"
        :can-view-competition="canViewCompetition"
        :can-view-registrations="canViewRegistrations"
        :is-suspended="isSuspended"
        :status-labels="statusLabelsMap"
        :format-labels="formatLabelsMap"
        :group-round-type-labels="groupRoundTypeLabelsMap"
        :updating-status-id="loadingStatusId ?? leaguesStore.updatingStatusId"
        :loading-edit-id="loadingEditId"
        :deleting-id="leaguesStore.deletingId"
        @open-status="openStatusDialog"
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
                دوره لیگی یافت نشد
              </div>
              <p class="text-xs text-muted-foreground">
                با فیلترها یا عبارت جستجوی فعلی هیچ دوره لیگی ثبت نشده است.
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
                هنوز دوره لیگی تعریف نشده است
              </div>
              <p class="text-xs text-muted-foreground">
                برای شروع، اولین دوره لیگ خود را ایجاد کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن دوره</span>
              </Button>
            </template>
          </div>
        </template>
      </LeagueEditionTable>

      <!-- Multi-Tab Create / Edit / View Sheet -->
      <LeagueEditionFormSheet
        v-model:open="sheetOpen"
        :mode="sheetMode"
        :initial-tab="sheetInitialTab"
        :edition="selectedEdition"
        :detail-loading="leaguesStore.detailLoading"
        :submitting="leaguesStore.submitting"
        :format-detail="leaguesStore.formatDetail"
        :format-loading="leaguesStore.formatLoading"
        :format-submitting="leaguesStore.formatSubmitting"
        :age-category-options="dropdownStore.organizerAgeCategoryOptions"
        :season-options="dropdownStore.organizerSeasonOptions"
        :form-series-options="dropdownStore.organizerFormLeagueSeriesOptions"
        :form-series-loading="dropdownStore.organizerFormLeagueSeriesLoading"
        :format-options="dropdownStore.leagueFormatOptions"
        :group-round-type-options="dropdownStore.groupRoundTypeOptions"
        :cutoff-preview="cutoffPreview"
        :cutoff-loading="leaguesStore.cutoffLoading"
        :cutoff-checked="cutoffChecked"
        :can-manage-cutoffs="canManageCutoffs"
        :can-update="canUpdate"
        :is-suspended="isSuspended"
        @age-category-change="handleAgeCategoryChange"
        @cutoff-query-change="handleCutoffQueryChange"
        @tab-change="handleSheetTabChange"
        @create="handleCreateSubmit"
        @update="handleUpdateSubmit"
        @save-format="handleSaveFormat"
      />

      <!-- Status Change Dialog -->
      <LeagueEditionStatusDialog
        v-model:open="statusDialogOpen"
        :loading="statusDialogLoading"
        :submitting="Boolean(leaguesStore.updatingStatusId)"
        :edition="statusTarget"
        :status-labels="statusLabelsMap"
        @confirm="handleStatusConfirm"
      />

      <!-- Delete Confirmation Dialog -->
      <ConfirmDialog
        v-model:open="deleteDialogOpen"
        title="حذف دوره لیگ"
        :description="`آیا از حذف دوره «${deleteTarget?.series?.name ?? ''} - ${deleteTarget?.season?.name ?? ''}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`"
        confirm-text="بله، حذف شود"
        variant="destructive"
        icon="trash"
        :loading="Boolean(leaguesStore.deletingId)"
        @confirm="confirmDelete"
      />
    </template>
  </div>
</template>
