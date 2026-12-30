<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TablePageSize from "~/components/table/TablePageSize.vue";
import type { DataTableOptions } from "~/components/table/types";
import RegistrationRequestActionDialog, {
  type RegistrationRequestActionType,
} from "~/components/view/organizer/registration-requests/RegistrationRequestActionDialog.vue";
import RegistrationRequestTable from "~/components/view/organizer/registration-requests/RegistrationRequestTable.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useOrganizerRegistrationRequestsStore } from "~/store/organizer/registration-requests";
import type {
  OrganizerRegistrationRequestItem,
  RegistrationRequestDirection,
  RegistrationRequestStatus,
} from "~/store/organizer/registration-requests/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const route = useRoute();
const router = useRouter();
const dropdownStore = useDropdownStore();
const workspaceStore = useOrganizerWorkspaceStore();
const requestsStore = useOrganizerRegistrationRequestsStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canView = computed(() => hasPermission("league-registrations.view"));
const canReview = computed(() => hasPermission("league-registrations.review"));
const canCancelInvite = computed(
  () =>
    hasPermission("league-teams.create") ||
    hasPermission("league-registrations.review"),
);
const canViewTeams = computed(() => hasPermission("league-teams.view"));

const VALID_DIRECTIONS: readonly ("ALL" | RegistrationRequestDirection)[] = [
  "ALL",
  "CLUB_REQUEST",
  "ORGANIZER_INVITE",
];
const VALID_STATUSES: readonly ("ALL" | RegistrationRequestStatus)[] = [
  "ALL",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELED",
  "EXPIRED",
];

const DIRECTION_OPTIONS: Array<{
  value: "ALL" | RegistrationRequestDirection;
  label: string;
}> = [
  { value: "ALL", label: "همه جهت‌ها" },
  { value: "CLUB_REQUEST", label: "درخواست‌های باشگاه‌ها" },
  { value: "ORGANIZER_INVITE", label: "دعوت‌های ما" },
];

const STATUS_OPTIONS: Array<{
  value: "ALL" | RegistrationRequestStatus;
  label: string;
}> = [
  { value: "ALL", label: "همه وضعیت‌ها" },
  { value: "PENDING", label: "در انتظار بررسی" },
  { value: "APPROVED", label: "تایید شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "CANCELED", label: "لغو شده" },
  { value: "EXPIRED", label: "منقضی شده" },
];

// ── Parsers ──────────────────────────────────────────────────────────────────
const parsePositiveInt = (val: unknown): number | null => {
  const num = Number(val);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const parseIdFilter = (val: unknown): string => {
  const num = parsePositiveInt(val);
  return num ? String(num) : "ALL";
};

const parseDirection = (val: unknown): "ALL" | RegistrationRequestDirection => {
  if (
    typeof val === "string" &&
    VALID_DIRECTIONS.includes(val as "ALL" | RegistrationRequestDirection)
  ) {
    return val as "ALL" | RegistrationRequestDirection;
  }
  return "ALL";
};

const parseStatus = (val: unknown): "ALL" | RegistrationRequestStatus => {
  if (
    typeof val === "string" &&
    VALID_STATUSES.includes(val as "ALL" | RegistrationRequestStatus)
  ) {
    return val as "ALL" | RegistrationRequestStatus;
  }
  return "PENDING";
};

const parsePageSize = (val: unknown): number => {
  const num = parsePositiveInt(val);
  return num && [5, 10, 20, 50, 100].includes(num) ? num : 10;
};

// ── Filter & Pagination State ────────────────────────────────────────────────
const searchInput = ref("");
const appliedSearch = ref("");
const selectedDirection = ref<"ALL" | RegistrationRequestDirection>("ALL");
const selectedStatus = ref<"ALL" | RegistrationRequestStatus>("PENDING");
const selectedSeasonId = ref<string>("ALL");
const selectedSeriesId = ref<string>("ALL");
const selectedEditionId = ref<string>("ALL");
const selectedOrgId = ref<string>("ALL");
const page = ref(1);
const pageSize = ref(10);

// ── Filter Drawer State ──────────────────────────────────────────────────────
const filterDrawerOpen = ref(false);
const draftFilters = reactive({
  status: "PENDING" as "ALL" | RegistrationRequestStatus,
  seasonId: "ALL",
  seriesId: "ALL",
  editionId: "ALL",
  organizationId: "ALL",
});

// ── Action Dialog State ──────────────────────────────────────────────────────
const actionDialogOpen = ref(false);
const actionDialogType = ref<RegistrationRequestActionType>("approve");
const actionTarget = ref<OrganizerRegistrationRequestItem | null>(null);

// ── Derived Values ───────────────────────────────────────────────────────────
const totalItems = computed(() => requestsStore.meta.total);

const activeDirection = computed<RegistrationRequestDirection | null>(() =>
  selectedDirection.value === "ALL" ? null : selectedDirection.value,
);
const activeStatus = computed<RegistrationRequestStatus | null>(() =>
  selectedStatus.value === "ALL" ? null : selectedStatus.value,
);
const activeSeasonId = computed<number | null>(() =>
  selectedSeasonId.value === "ALL" ? null : Number(selectedSeasonId.value),
);
const activeSeriesId = computed<number | null>(() =>
  selectedSeriesId.value === "ALL" ? null : Number(selectedSeriesId.value),
);
const activeEditionId = computed<number | null>(() =>
  selectedEditionId.value === "ALL" ? null : Number(selectedEditionId.value),
);
const activeOrgId = computed<number | null>(() =>
  selectedOrgId.value === "ALL" ? null : Number(selectedOrgId.value),
);

const activeDrawerFiltersCount = computed(() => {
  let count = 0;
  if (selectedStatus.value !== "PENDING") count += 1;
  if (selectedSeasonId.value !== "ALL") count += 1;
  if (selectedSeriesId.value !== "ALL") count += 1;
  if (selectedEditionId.value !== "ALL") count += 1;
  if (selectedOrgId.value !== "ALL") count += 1;
  return count;
});

const hasActiveFilters = computed(
  () =>
    selectedDirection.value !== "ALL" ||
    activeDrawerFiltersCount.value > 0 ||
    appliedSearch.value.length > 0,
);

interface OrgFilterOption {
  value: string;
  label: string;
}

const orgFilterOptions = computed<OrgFilterOption[]>(() => [
  { value: "ALL", label: "همه باشگاه‌ها" },
  ...dropdownStore.organizerOrganizationOptions.map((org) => ({
    value: String(org.value),
    label: org.label,
  })),
]);

const draftOrgOption = computed<OrgFilterOption>({
  get: () =>
    orgFilterOptions.value.find(
      (opt) => opt.value === draftFilters.organizationId,
    ) ?? {
      value: "ALL",
      label: "همه باشگاه‌ها",
    },
  set: (opt) => {
    draftFilters.organizationId = parseIdFilter(opt?.value);
  },
});

const openFilterDrawer = () => {
  draftFilters.status = selectedStatus.value;
  draftFilters.seasonId = selectedSeasonId.value;
  draftFilters.seriesId = selectedSeriesId.value;
  draftFilters.editionId = selectedEditionId.value;
  draftFilters.organizationId = selectedOrgId.value;
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: activeSeasonId.value,
    seriesId: activeSeriesId.value,
  });
  filterDrawerOpen.value = true;
};

const handleDraftSeasonChange = (value: unknown) => {
  const next = parseIdFilter(value);
  if (draftFilters.seasonId === next) return;
  draftFilters.seasonId = next;
  draftFilters.editionId = "ALL";
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: draftFilters.seasonId === "ALL" ? null : Number(draftFilters.seasonId),
    seriesId: draftFilters.seriesId === "ALL" ? null : Number(draftFilters.seriesId),
  });
};

const handleDraftSeriesChange = (value: unknown) => {
  const next = parseIdFilter(value);
  if (draftFilters.seriesId === next) return;
  draftFilters.seriesId = next;
  draftFilters.editionId = "ALL";
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: draftFilters.seasonId === "ALL" ? null : Number(draftFilters.seasonId),
    seriesId: draftFilters.seriesId === "ALL" ? null : Number(draftFilters.seriesId),
  });
};

const applyDrawerFilters = () => {
  selectedStatus.value = draftFilters.status;
  selectedSeasonId.value = draftFilters.seasonId;
  selectedSeriesId.value = draftFilters.seriesId;
  selectedEditionId.value = draftFilters.editionId;
  selectedOrgId.value = draftFilters.organizationId;
  page.value = 1;
  filterDrawerOpen.value = false;
  void applyFilterAndReload();
};

const clearDrawerFilters = () => {
  draftFilters.status = "PENDING";
  draftFilters.seasonId = "ALL";
  draftFilters.seriesId = "ALL";
  draftFilters.editionId = "ALL";
  draftFilters.organizationId = "ALL";
  selectedStatus.value = "PENDING";
  selectedSeasonId.value = "ALL";
  selectedSeriesId.value = "ALL";
  selectedEditionId.value = "ALL";
  selectedOrgId.value = "ALL";
  page.value = 1;
  filterDrawerOpen.value = false;
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: null,
    seriesId: null,
  });
  void applyFilterAndReload();
};

const isSubmittingAction = computed(
  () =>
    actionTarget.value !== null &&
    requestsStore.actionLoadingId === actionTarget.value.id,
);

// ── Query Sync & Load Helpers ────────────────────────────────────────────────
let isSyncingQuery = false;
let lastOptionsKey = "";
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const clearSearchTimeout = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
    searchTimeout = null;
  }
};

const serializeStateKey = () =>
  [
    page.value,
    pageSize.value,
    selectedDirection.value,
    selectedStatus.value,
    selectedSeasonId.value,
    selectedSeriesId.value,
    selectedEditionId.value,
    selectedOrgId.value,
    appliedSearch.value,
  ].join("|");

const buildQuery = (): Record<string, string> => {
  const query: Record<string, string> = {};
  if (selectedDirection.value !== "ALL") {
    query.direction = selectedDirection.value;
  }
  if (selectedStatus.value !== "PENDING") {
    query.status = selectedStatus.value;
  }
  if (selectedSeasonId.value !== "ALL") {
    query.seasonId = selectedSeasonId.value;
  }
  if (selectedSeriesId.value !== "ALL") {
    query.seriesId = selectedSeriesId.value;
  }
  if (selectedEditionId.value !== "ALL") {
    query.editionId = selectedEditionId.value;
  }
  if (selectedOrgId.value !== "ALL") {
    query.organizationId = selectedOrgId.value;
  }
  if (appliedSearch.value) {
    query.search = appliedSearch.value;
  }
  if (page.value > 1) {
    query.page = String(page.value);
  }
  if (pageSize.value !== 10) {
    query.pageSize = String(pageSize.value);
  }
  return query;
};

const syncQuery = async () => {
  const nextQuery = buildQuery();
  const currentKeys = Object.keys(route.query).sort();
  const nextKeys = Object.keys(nextQuery).sort();
  const unchanged =
    currentKeys.length === nextKeys.length &&
    nextKeys.every((key) => String(route.query[key] ?? "") === nextQuery[key]);
  if (unchanged) return;

  isSyncingQuery = true;
  try {
    await router.replace({ query: nextQuery });
  } finally {
    await nextTick();
    isSyncingQuery = false;
  }
};

const hydrateFromQuery = (q: typeof route.query): boolean => {
  const nextDirection = parseDirection(q.direction);
  const nextStatus = parseStatus(q.status);
  const nextSeasonId = parseIdFilter(q.seasonId);
  const nextSeriesId = parseIdFilter(q.seriesId);
  const nextEditionId = parseIdFilter(q.editionId);
  const nextOrgId = parseIdFilter(q.organizationId);
  const nextSearch = typeof q.search === "string" ? q.search.trim() : "";
  const nextPage = parsePositiveInt(q.page) ?? 1;
  const nextPageSize = parsePageSize(q.pageSize);

  const changed =
    selectedDirection.value !== nextDirection ||
    selectedStatus.value !== nextStatus ||
    selectedSeasonId.value !== nextSeasonId ||
    selectedSeriesId.value !== nextSeriesId ||
    selectedEditionId.value !== nextEditionId ||
    selectedOrgId.value !== nextOrgId ||
    appliedSearch.value !== nextSearch ||
    page.value !== nextPage ||
    pageSize.value !== nextPageSize;

  selectedDirection.value = nextDirection;
  selectedStatus.value = nextStatus;
  selectedSeasonId.value = nextSeasonId;
  selectedSeriesId.value = nextSeriesId;
  selectedEditionId.value = nextEditionId;
  selectedOrgId.value = nextOrgId;
  searchInput.value = nextSearch;
  appliedSearch.value = nextSearch;
  page.value = nextPage;
  pageSize.value = nextPageSize;

  return changed;
};

const loadRequests = async () => {
  if (!workspaceStore.activeOrganizerId || !canView.value) return;
  lastOptionsKey = `${page.value}:${pageSize.value}`;
  await requestsStore.fetchRequests({
    page: page.value,
    pageSize: pageSize.value,
    direction: activeDirection.value,
    status: activeStatus.value,
    seasonId: activeSeasonId.value,
    seriesId: activeSeriesId.value,
    editionId: activeEditionId.value,
    organizationId: activeOrgId.value,
    search: appliedSearch.value || undefined,
    organizerId: workspaceStore.activeOrganizerId,
  });
};

const loadDropdowns = async (force = false, organizerId?: number) => {
  await Promise.allSettled([
    dropdownStore.fetchOrganizerSeasonOptions(force, organizerId),
    dropdownStore.fetchOrganizerLeagueSeriesOptions(force, organizerId),
    dropdownStore.fetchOrganizerLeagueEditionOptions({
      seasonId: activeSeasonId.value,
      seriesId: activeSeriesId.value,
      organizerId,
    }),
    dropdownStore.fetchOrganizerOrganizationOptions(force, organizerId),
  ]);
};

const applyFilterAndReload = async () => {
  await syncQuery();
  await loadRequests();
};

// ── Filter Handlers ──────────────────────────────────────────────────────────
watch(searchInput, (value) => {
  clearSearchTimeout();
  const next = value.trim();
  if (next === appliedSearch.value) return;
  searchTimeout = setTimeout(() => {
    appliedSearch.value = next;
    page.value = 1;
    void applyFilterAndReload();
  }, 300);
});

const clearSearch = () => {
  clearSearchTimeout();
  if (!searchInput.value && !appliedSearch.value) return;
  searchInput.value = "";
  appliedSearch.value = "";
  page.value = 1;
  void applyFilterAndReload();
};

const handleDirectionChange = (value: unknown) => {
  const next = parseDirection(value);
  if (selectedDirection.value === next) return;
  selectedDirection.value = next;
  page.value = 1;
  void applyFilterAndReload();
};

const handleStatusChange = (value: unknown) => {
  const next = parseStatus(value);
  if (selectedStatus.value === next) return;
  selectedStatus.value = next;
  page.value = 1;
  void applyFilterAndReload();
};

const handleSeasonChange = (value: unknown) => {
  const next = parseIdFilter(value);
  if (selectedSeasonId.value === next) return;
  selectedSeasonId.value = next;
  selectedEditionId.value = "ALL";
  page.value = 1;
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: activeSeasonId.value,
    seriesId: activeSeriesId.value,
  });
  void applyFilterAndReload();
};

const handleSeriesChange = (value: unknown) => {
  const next = parseIdFilter(value);
  if (selectedSeriesId.value === next) return;
  selectedSeriesId.value = next;
  selectedEditionId.value = "ALL";
  page.value = 1;
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: activeSeasonId.value,
    seriesId: activeSeriesId.value,
  });
  void applyFilterAndReload();
};

const handleEditionChange = (value: unknown) => {
  const next = parseIdFilter(value);
  if (selectedEditionId.value === next) return;
  selectedEditionId.value = next;
  page.value = 1;
  void applyFilterAndReload();
};

const handleOrgChange = (value: string) => {
  const next = parseIdFilter(value);
  if (selectedOrgId.value === next) return;
  selectedOrgId.value = next;
  page.value = 1;
  void applyFilterAndReload();
};

const resetFilters = () => {
  clearSearchTimeout();
  searchInput.value = "";
  appliedSearch.value = "";
  selectedDirection.value = "ALL";
  selectedStatus.value = "PENDING";
  selectedSeasonId.value = "ALL";
  selectedSeriesId.value = "ALL";
  selectedEditionId.value = "ALL";
  selectedOrgId.value = "ALL";
  page.value = 1;
  void dropdownStore.fetchOrganizerLeagueEditionOptions({
    seasonId: null,
    seriesId: null,
  });
  void applyFilterAndReload();
};

const showAllStatuses = () => {
  selectedStatus.value = "ALL";
  page.value = 1;
  void applyFilterAndReload();
};

const handlePageSizeChange = (value: number) => {
  const next = Number(value);
  if (!Number.isInteger(next) || next <= 0) return;
  const key = `1:${next}`;
  if (key === lastOptionsKey && page.value === 1 && pageSize.value === next) {
    return;
  }
  pageSize.value = next;
  page.value = 1;
  void applyFilterAndReload();
};

const handleTableOptionsChange = (options: DataTableOptions) => {
  const key = `${options.page}:${options.itemsPerPage}`;
  if (key === lastOptionsKey) return;
  const sizeChanged = options.itemsPerPage !== pageSize.value;
  pageSize.value = options.itemsPerPage;
  page.value = sizeChanged ? 1 : options.page;
  void applyFilterAndReload();
};

// ── Approve / Reject / Cancel Dialog Handlers ────────────────────────────────
const openActionDialog = (
  type: RegistrationRequestActionType,
  item: OrganizerRegistrationRequestItem,
) => {
  if (isSuspended.value || requestsStore.actionLoadingId !== null) return;
  if (type === "approve" && item.approveLock) return;
  if (type === "reject" && item.rejectLock) return;
  if (type === "cancel" && item.cancelLock) return;

  actionDialogType.value = type;
  actionTarget.value = item;
  actionDialogOpen.value = true;
};

const handleActionConfirm = async (responseNote?: string) => {
  if (!actionTarget.value) return;
  const targetId = actionTarget.value.id;

  let result: OrganizerRegistrationRequestItem | null = null;
  if (actionDialogType.value === "approve") {
    result = await requestsStore.approveRequest(targetId);
  } else if (actionDialogType.value === "reject") {
    result = await requestsStore.rejectRequest(targetId, responseNote);
  } else {
    result = await requestsStore.cancelInvite(targetId);
  }

  if (!result) return;

  actionDialogOpen.value = false;
  actionTarget.value = null;

  // Step back a page if the removed row was the only one on a non-first page
  const statusFiltersOut =
    activeStatus.value !== null && activeStatus.value !== result.status;
  if (statusFiltersOut && requestsStore.list.length <= 1 && page.value > 1) {
    page.value -= 1;
    await syncQuery();
  }

  await Promise.all([
    loadRequests(),
    requestsStore.fetchSummary({ force: true }),
  ]);
};

// ── External Route Query Watch ───────────────────────────────────────────────
watch(
  () => route.query,
  (q) => {
    if (isSyncingQuery || !canView.value) return;
    const prevKey = serializeStateKey();
    const prevSeason = selectedSeasonId.value;
    const prevSeries = selectedSeriesId.value;
    hydrateFromQuery(q);
    const nextKey = serializeStateKey();
    if (prevKey === nextKey) return;

    if (prevSeason !== selectedSeasonId.value || prevSeries !== selectedSeriesId.value) {
      void dropdownStore.fetchOrganizerLeagueEditionOptions({
        seasonId: activeSeasonId.value,
        seriesId: activeSeriesId.value,
      });
    }
    void loadRequests();
  },
);

// ── Workspace Switch Reset ───────────────────────────────────────────────────
watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    clearSearchTimeout();
    filterDrawerOpen.value = false;
    actionDialogOpen.value = false;
    actionTarget.value = null;

    searchInput.value = "";
    appliedSearch.value = "";
    selectedDirection.value = "ALL";
    selectedStatus.value = "PENDING";
    selectedSeasonId.value = "ALL";
    selectedSeriesId.value = "ALL";
    selectedEditionId.value = "ALL";
    selectedOrgId.value = "ALL";
    page.value = 1;
    lastOptionsKey = "";

    requestsStore.reset();
    dropdownStore.resetOrganizerDropdowns();

    void syncQuery().then(() => {
      if (id && canView.value) {
        void Promise.all([
          loadDropdowns(true, id),
          loadRequests(),
          requestsStore.fetchSummary({ force: true, organizerId: id }),
        ]);
      }
    });
  },
);

// ── Init ─────────────────────────────────────────────────────────────────────
onMounted(() => {
  if (!canView.value) return;
  hydrateFromQuery(route.query);
  void Promise.all([
    loadDropdowns(false, workspaceStore.activeOrganizerId ?? undefined),
    loadRequests(),
    requestsStore.fetchSummary({
      force: true,
      organizerId: workspaceStore.activeOrganizerId ?? undefined,
    }),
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
          دسترسی به درخواست‌های ثبت‌نام ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا بررسی درخواست‌ها و دعوت‌نامه‌های ثبت‌نام این
          برگزارکننده، با مالک فضای کاری تماس بگیرید.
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
          در حالت تعلیق امکان تایید، رد یا لغو درخواست‌ها و دعوت‌نامه‌ها
          غیرفعال است و فقط مشاهده اطلاعات ممکن خواهد بود.
        </AlertDescription>
      </Alert>

      <!-- Toolbar Header Card (Table-Only) -->
      <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-inbox class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-foreground">
                  درخواست‌های ثبت‌نام
                </h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ totalItems }} مورد
                </Badge>
                <Badge
                  v-if="requestsStore.pendingCount > 0"
                  variant="secondary"
                  class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                >
                  {{ requestsStore.pendingCount }} در انتظار بررسی
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                درخواست‌های ثبت‌نام باشگاه‌ها و دعوت‌نامه‌های ارسالی به تیم‌ها
                را بررسی و مدیریت کنید.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <TablePageSize
              :model-value="pageSize"
              @update:model-value="handlePageSizeChange"
            />
          </div>
        </CardContent>
      </Card>

      <!-- Search & Filter Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2.5 sm:flex-nowrap"
      >
        <!-- Search (Top row on mobile, inline on desktop) -->
        <div
          class="relative order-1 w-full sm:order-2 sm:min-w-[200px] sm:max-w-sm sm:flex-1 lg:max-w-md"
        >
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="searchInput"
            type="text"
            placeholder="جستجو"
            aria-label="جستجو"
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

        <!-- Direction + Filter Actions (One row below search on mobile, inline on desktop) -->
        <div class="order-2 flex w-full items-center gap-2 sm:contents">
          <div class="min-w-0 flex-1 sm:order-1 sm:w-auto sm:flex-none">
            <Select
              :model-value="selectedDirection"
              @update:model-value="handleDirectionChange"
            >
              <SelectTrigger
                class="h-9 w-full min-w-0 shrink-0 rounded-xl bg-card px-3 text-xs shadow-xs sm:w-auto sm:min-w-[165px] sm:px-3.5"
                aria-label="فیلتر جهت درخواست"
              >
                <SelectValue placeholder="همه جهت‌ها" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="opt in DIRECTION_OPTIONS"
                  :key="opt.value"
                  :value="opt.value"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Filter & Reset Buttons (Left / End in RTL) -->
          <div class="flex shrink-0 items-center gap-2 sm:order-3 sm:ms-auto">
            <Button
              v-if="activeDrawerFiltersCount > 0"
              type="button"
              variant="outline"
              size="sm"
              class="h-9 cursor-pointer rounded-full bg-card px-3 text-xs shadow-xs sm:px-4"
              @click="clearDrawerFilters"
            >
              حذف فیلتر
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-card px-3 text-xs shadow-xs sm:px-4"
              @click="openFilterDrawer"
            >
              <icon-filter class="size-4" aria-hidden="true" />
              <span>فیلتر</span>
              <Badge
                v-if="activeDrawerFiltersCount > 0"
                variant="secondary"
                class="rounded-full bg-primary px-1.5 py-0 text-[10px] font-semibold leading-4 text-primary-foreground"
              >
                {{ activeDrawerFiltersCount }}
              </Badge>
            </Button>
          </div>
        </div>
      </div>

      <!-- Filter Drawer / Sheet -->
      <LayoutResponsiveSheet
        :open="filterDrawerOpen"
        title="فیلتر درخواست‌های ثبت‌نام"
        description="درخواست‌ها را بر اساس معیارهای دلخواه فیلتر کنید"
        @update:open="filterDrawerOpen = $event"
      >
        <div
          class="flex min-w-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto px-4 py-3"
        >
          <!-- Status -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-foreground">وضعیت</span>
            <Select v-model="draftFilters.status" dir="rtl">
              <SelectTrigger
                class="h-9 w-full rounded-xl bg-card px-3.5 text-xs"
                aria-label="فیلتر وضعیت"
              >
                <SelectValue placeholder="در انتظار بررسی" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem
                  v-for="opt in STATUS_OPTIONS"
                  :key="opt.value"
                  :value="opt.value"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Season -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-foreground">فصل</span>
            <Select
              :model-value="draftFilters.seasonId"
              dir="rtl"
              @update:model-value="handleDraftSeasonChange"
            >
              <SelectTrigger
                class="h-9 w-full rounded-xl bg-card px-3.5 text-xs"
                aria-label="فیلتر فصل"
              >
                <SelectValue placeholder="همه فصل‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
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
          </div>

          <!-- League Series -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-foreground">سری لیگ</span>
            <Select
              :model-value="draftFilters.seriesId"
              dir="rtl"
              @update:model-value="handleDraftSeriesChange"
            >
              <SelectTrigger
                class="h-9 w-full rounded-xl bg-card px-3.5 text-xs"
                aria-label="فیلتر سری لیگ"
              >
                <SelectValue placeholder="همه سری‌های لیگ" />
              </SelectTrigger>
              <SelectContent dir="rtl">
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
          </div>

          <!-- League Edition -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-foreground">دوره لیگ</span>
            <Select v-model="draftFilters.editionId" dir="rtl">
              <SelectTrigger
                class="h-9 w-full rounded-xl bg-card px-3.5 text-xs"
                aria-label="فیلتر دوره لیگ"
              >
                <SelectValue placeholder="همه دوره‌های لیگ" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value="ALL" class="text-xs">همه دوره‌های لیگ</SelectItem>
                <SelectItem
                  v-for="ed in dropdownStore.organizerLeagueEditionOptions"
                  :key="ed.value"
                  :value="String(ed.value)"
                  class="text-xs"
                >
                  {{ ed.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Organization Searchable Combobox -->
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-foreground">باشگاه / سازمان</span>
            <Combobox v-model="draftOrgOption" by="value" dir="rtl">
              <ComboboxAnchor as-child>
                <ComboboxTrigger as-child>
                  <Button
                    type="button"
                    variant="outline"
                    class="h-9 w-full cursor-pointer justify-between gap-2 rounded-xl bg-card px-3.5 text-xs font-normal"
                    aria-label="فیلتر باشگاه / سازمان"
                  >
                    <span class="truncate">{{ draftOrgOption.label }}</span>
                    <icon-arrow-down
                      class="size-3.5 shrink-0 text-muted-foreground opacity-70"
                      aria-hidden="true"
                    />
                  </Button>
                </ComboboxTrigger>
              </ComboboxAnchor>

              <ComboboxList
                align="start"
                class="min-w-[220px] rounded-xl"
                dir="rtl"
              >
                <ComboboxInput
                  dir="rtl"
                  placeholder="جستجوی باشگاه..."
                  class="h-9 text-xs"
                />
                <ComboboxEmpty dir="rtl" class="py-4 text-xs text-muted-foreground">
                  باشگاهی یافت نشد.
                </ComboboxEmpty>
                <ComboboxViewport class="max-h-[232px]">
                  <ComboboxGroup dir="rtl">
                    <ComboboxItem
                      v-for="opt in orgFilterOptions"
                      :key="opt.value"
                      :value="opt"
                      :text-value="opt.label"
                      class="h-8 cursor-pointer justify-between text-xs"
                    >
                      <span class="truncate">{{ opt.label }}</span>
                      <ComboboxItemIndicator>
                        <icon-check
                          class="size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  </ComboboxGroup>
                </ComboboxViewport>
              </ComboboxList>
            </Combobox>
          </div>
        </div>

        <template #footer>
          <Button
            type="button"
            class="cursor-pointer rounded-full bg-primary text-xs font-semibold text-white hover:bg-primary/90"
            @click="applyDrawerFilters"
          >
            اعمال فیلتر
          </Button>
          <Button
            type="button"
            variant="outline"
            class="cursor-pointer rounded-full text-xs"
            @click="clearDrawerFilters"
          >
            حذف فیلترها
          </Button>
        </template>
      </LayoutResponsiveSheet>

      <!-- Table View (Table-Only) -->
      <RegistrationRequestTable
        v-model:page="page"
        v-model:items-per-page="pageSize"
        :items="requestsStore.list"
        :items-length="totalItems"
        :loading="requestsStore.loading"
        :can-review="canReview"
        :can-cancel-invite="canCancelInvite"
        :can-view-teams="canViewTeams"
        :is-suspended="isSuspended"
        :action-loading-id="requestsStore.actionLoadingId"
        @update-options="handleTableOptionsChange"
        @approve="openActionDialog('approve', $event)"
        @reject="openActionDialog('reject', $event)"
        @cancel="openActionDialog('cancel', $event)"
      >
        <template #no-data>
          <div
            class="flex flex-col items-center justify-center gap-3 text-center"
          >
            <div
              class="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-inbox class="size-5" aria-hidden="true" />
            </div>

            <template v-if="hasActiveFilters">
              <div class="text-sm font-bold text-foreground">
                درخواستی با این فیلترها یافت نشد
              </div>
              <p class="text-xs text-muted-foreground">
                فیلترهای انتخاب‌شده را تغییر دهید یا پاک کنید.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="resetFilters"
              >
                حذف فیلترها
              </Button>
            </template>

            <template v-else-if="selectedStatus === 'PENDING'">
              <div class="text-sm font-bold text-foreground">
                هیچ درخواست در انتظار بررسی وجود ندارد
              </div>
              <p class="text-xs text-muted-foreground">
                در حال حاضر صف بررسی شما خالی است. می‌توانید سابقه همه
                وضعیت‌ها را مشاهده کنید.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="showAllStatuses"
              >
                مشاهده همه وضعیت‌ها
              </Button>
            </template>

            <template v-else>
              <div class="text-sm font-bold text-foreground">
                هنوز درخواست یا دعوت‌نامه‌ای ثبت نشده است
              </div>
              <p class="text-xs text-muted-foreground">
                با ثبت درخواست توسط باشگاه‌ها یا ارسال دعوت‌نامه از صفحه تیم‌های
                لیگ، موارد اینجا نمایش داده می‌شوند.
              </p>
            </template>
          </div>
        </template>
      </RegistrationRequestTable>

      <!-- Approve / Reject / Cancel Dialog -->
      <RegistrationRequestActionDialog
        v-model:open="actionDialogOpen"
        :type="actionDialogType"
        :target="actionTarget"
        :submitting="isSubmittingAction"
        @confirm="handleActionConfirm"
      />
    </template>
  </div>
</template>
