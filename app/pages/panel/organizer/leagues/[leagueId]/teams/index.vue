<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import InfiniteScroll from "~/components/InfiniteScroll.vue";
import EligibleTeamCard from "~/components/view/organizer/league-teams/EligibleTeamCard.vue";
import LeagueInviteCard from "~/components/view/organizer/league-teams/LeagueInviteCard.vue";
import LeagueTeamCard from "~/components/view/organizer/league-teams/LeagueTeamCard.vue";
import LeagueTeamRosterSheet from "~/components/view/organizer/league-teams/LeagueTeamRosterSheet.vue";
import LeagueTeamsHeaderCard, {
  type LeagueTeamsMode,
} from "~/components/view/organizer/league-teams/LeagueTeamsHeaderCard.vue";
import TeamActionConfirmDialog, {
  type TeamActionConfirmTarget,
  type TeamActionConfirmType,
} from "~/components/view/organizer/league-teams/TeamActionConfirmDialog.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useOrganizerLeagueTeamsStore } from "~/store/organizer/league-teams";
import type {
  LeagueInviteStatus,
  OrganizerEligibleTeamItem,
  OrganizerLeagueInviteItem,
  OrganizerLeagueTeamItem,
} from "~/store/organizer/league-teams/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const route = useRoute();
const dropdownStore = useDropdownStore();
const workspaceStore = useOrganizerWorkspaceStore();
const store = useOrganizerLeagueTeamsStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canViewTeams = computed(() => hasPermission("league-teams.view"));
const canCreateTeams = computed(() => hasPermission("league-teams.create"));
const canDeleteTeams = computed(() => hasPermission("league-teams.delete"));
const canViewRoster = computed(() => hasPermission("league-roster.view"));
const canViewEdition = computed(() => hasPermission("leagues.view"));
const canViewRegistrations = computed(() =>
  hasPermission("league-registrations.view"),
);
const canCancelInvite = computed(
  () =>
    hasPermission("league-teams.create") ||
    hasPermission("league-registrations.review"),
);

const leagueId = computed<number>(() => {
  const raw = Number(route.params.leagueId);
  return Number.isInteger(raw) && raw > 0 ? raw : 0;
});

const isValidLeagueId = computed(() => leagueId.value > 0);
const isFinishedLeague = computed(
  () => store.editionDetail?.status === "FINISHED",
);

const PAGE_SIZE = 12;

// ── Mode & Filters ───────────────────────────────────────────────────────────
const mode = ref<LeagueTeamsMode>("list");
const searchInput = ref("");
const appliedSearch = ref("");
const inviteStatusFilter = ref<"ALL" | LeagueInviteStatus>("ALL");
const selectedOrgId = ref<string>("ALL");
const sameAgeCategoryOnly = ref(false);
const page = ref(1);

const INVITE_STATUS_OPTIONS: Array<{
  value: "ALL" | LeagueInviteStatus;
  label: string;
}> = [
  { value: "ALL", label: "همه وضعیت‌ها" },
  { value: "PENDING", label: "در انتظار پاسخ" },
  { value: "APPROVED", label: "پذیرفته‌شده" },
  { value: "REJECTED", label: "رد شده" },
  { value: "CANCELED", label: "لغو شده" },
  { value: "EXPIRED", label: "منقضی شده" },
];

const VALID_INVITE_STATUSES: LeagueInviteStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELED",
  "EXPIRED",
];

// ── Confirm Dialog State ─────────────────────────────────────────────────────
const confirmOpen = ref(false);
const confirmType = ref<TeamActionConfirmType>("remove");
const confirmTarget = ref<TeamActionConfirmTarget>(null);

// ── Roster Sheet State ───────────────────────────────────────────────────────
const rosterOpen = ref(false);
const rosterTarget = ref<OrganizerLeagueTeamItem | null>(null);

// ── Computed Flags ───────────────────────────────────────────────────────────
const activeInviteStatus = computed<LeagueInviteStatus | null>(() =>
  inviteStatusFilter.value === "ALL" ? null : inviteStatusFilter.value,
);

const activeOrgId = computed<number | null>(() =>
  selectedOrgId.value === "ALL" ? null : Number(selectedOrgId.value),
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

const selectedOrgOption = computed<OrgFilterOption>({
  get: () =>
    orgFilterOptions.value.find((opt) => opt.value === selectedOrgId.value) ?? {
      value: "ALL",
      label: "همه باشگاه‌ها",
    },
  set: (opt) => {
    handleOrgFilterChange(opt?.value ?? "ALL");
  },
});

const isActionBusy = computed(
  () =>
    store.addingTeamId !== null ||
    store.removingLeagueTeamId !== null ||
    store.cancelingInviteId !== null,
);

const isListFiltered = computed(() => appliedSearch.value.length > 0);
const isInvitesFiltered = computed(
  () => appliedSearch.value.length > 0 || activeInviteStatus.value !== null,
);
const isAddFiltered = computed(
  () =>
    appliedSearch.value.length > 0 ||
    activeOrgId.value !== null ||
    sameAgeCategoryOnly.value,
);

const hasMoreTeams = computed(
  () =>
    store.leagueTeamList.length > 0 &&
    store.leagueTeamList.length < store.leagueTeamMeta.total,
);
const hasMoreInvites = computed(
  () =>
    store.inviteList.length > 0 &&
    store.inviteList.length < store.inviteMeta.total,
);
const hasMoreEligible = computed(
  () =>
    store.eligibleTeamList.length > 0 &&
    store.eligibleTeamList.length < store.eligibleTeamMeta.total,
);

// ── Debounced Search ─────────────────────────────────────────────────────────
let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const clearSearchTimeout = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
    searchTimeout = null;
  }
};

// ── Data Loaders ─────────────────────────────────────────────────────────────
const refreshEditionSilently = () => {
  if (!canViewEdition.value || !leagueId.value) return;
  void store.fetchEditionDetail(leagueId.value, { silent: true });
};

const loadLeagueTeams = (options?: { append?: boolean }) => {
  if (!leagueId.value) return;
  return store.fetchLeagueTeams(leagueId.value, {
    page: page.value,
    pageSize: PAGE_SIZE,
    search: appliedSearch.value || undefined,
    append: options?.append,
  });
};

const loadInvites = (options?: { append?: boolean }) => {
  if (!leagueId.value) return;
  return store.fetchInvites(leagueId.value, {
    page: page.value,
    pageSize: PAGE_SIZE,
    status: activeInviteStatus.value,
    search: appliedSearch.value || undefined,
    append: options?.append,
  });
};

const loadEligible = (options?: { append?: boolean }) => {
  if (!leagueId.value) return;
  return store.fetchEligibleTeams(leagueId.value, {
    page: page.value,
    pageSize: PAGE_SIZE,
    search: appliedSearch.value || undefined,
    organizationId: activeOrgId.value,
    sameAgeCategoryOnly: sameAgeCategoryOnly.value,
    append: options?.append,
  });
};

const loadMain = (options?: { append?: boolean }) => {
  if (mode.value === "add") return loadEligible(options);
  if (mode.value === "invites") return loadInvites(options);
  return loadLeagueTeams(options);
};

const loadSidebar = () => {
  if (!leagueId.value) return;
  return store.fetchSidebarTeams(leagueId.value);
};

const loadPendingCount = () => {
  if (!leagueId.value) return;
  return store.fetchPendingInvitesCount(leagueId.value);
};

const loadMore = () => {
  if (mode.value === "list") {
    if (store.leagueTeamLoading || !hasMoreTeams.value) return;
  } else if (mode.value === "invites") {
    if (store.inviteLoading || !hasMoreInvites.value) return;
  } else {
    if (store.eligibleLoading || !hasMoreEligible.value) return;
  }
  page.value += 1;
  void loadMain({ append: true });
};

// ── Search & Filter Handlers ─────────────────────────────────────────────────
watch(searchInput, (value) => {
  clearSearchTimeout();
  const next = value.trim();
  if (next === appliedSearch.value) return;
  searchTimeout = setTimeout(() => {
    appliedSearch.value = next;
    page.value = 1;
    void loadMain();
  }, 300);
});

const clearSearch = () => {
  clearSearchTimeout();
  searchInput.value = "";
  appliedSearch.value = "";
  page.value = 1;
  void loadMain();
};

const handleInviteStatusChange = (value: unknown) => {
  const next: "ALL" | LeagueInviteStatus =
    typeof value === "string" &&
    VALID_INVITE_STATUSES.includes(value as LeagueInviteStatus)
      ? (value as LeagueInviteStatus)
      : "ALL";
  if (inviteStatusFilter.value === next) return;
  inviteStatusFilter.value = next;
  page.value = 1;
  void loadInvites();
};

const handleOrgFilterChange = (value: unknown) => {
  const next =
    typeof value === "string" && value !== "ALL" && /^\d+$/.test(value)
      ? value
      : "ALL";
  if (selectedOrgId.value === next) return;
  selectedOrgId.value = next;
  page.value = 1;
  void loadEligible();
};

const handleSameAgeToggle = (value: boolean) => {
  sameAgeCategoryOnly.value = value;
  page.value = 1;
  void loadEligible();
};

const clearFilters = () => {
  clearSearchTimeout();
  searchInput.value = "";
  appliedSearch.value = "";
  inviteStatusFilter.value = "ALL";
  selectedOrgId.value = "ALL";
  sameAgeCategoryOnly.value = false;
  page.value = 1;
  void loadMain();
};

const switchMode = (next: LeagueTeamsMode) => {
  if (next === "add" && (!canCreateTeams.value || isSuspended.value || store.registerLock)) {
    return;
  }
  if (mode.value === next) return;
  clearSearchTimeout();
  mode.value = next;
  searchInput.value = "";
  appliedSearch.value = "";
  selectedOrgId.value = "ALL";
  sameAgeCategoryOnly.value = false;
  page.value = 1;

  if (next === "add") {
    void dropdownStore.fetchOrganizerOrganizationOptions();
    void loadSidebar();
  }
  void loadMain();
};

// ── Confirm Action Handlers ──────────────────────────────────────────────────
const openAddConfirm = (item: OrganizerEligibleTeamItem) => {
  if (isSuspended.value || store.registerLock || isActionBusy.value) return;
  confirmType.value = "add";
  confirmTarget.value = item;
  confirmOpen.value = true;
};

const openRemoveConfirm = (item: OrganizerLeagueTeamItem) => {
  if (isSuspended.value || item.unregisterLock || isActionBusy.value) return;
  confirmType.value = "remove";
  confirmTarget.value = item;
  confirmOpen.value = true;
};

const openCancelInviteConfirm = (item: OrganizerLeagueInviteItem) => {
  if (isSuspended.value || item.cancelLock || isActionBusy.value) return;
  confirmType.value = "cancelInvite";
  confirmTarget.value = item;
  confirmOpen.value = true;
};

const handleConfirm = async (note?: string) => {
  const target = confirmTarget.value;
  if (!target || !leagueId.value) return;

  if (confirmType.value === "add") {
    const elig = target as OrganizerEligibleTeamItem;
    const res = await store.registerOrInviteTeam(
      leagueId.value,
      elig.team.id,
      elig.isManagedByCaller ? undefined : note,
    );
    if (!res) return;
    confirmOpen.value = false;
    confirmTarget.value = null;
    page.value = 1;
    await Promise.all([
      loadSidebar(),
      loadEligible(),
      loadPendingCount(),
    ]);
    refreshEditionSilently();
    return;
  }

  if (confirmType.value === "cancelInvite") {
    const inv = target as OrganizerLeagueInviteItem;
    const ok = await store.cancelInvite(inv.id);
    if (!ok) return;
    confirmOpen.value = false;
    confirmTarget.value = null;
    page.value = 1;
    await Promise.all([loadInvites(), loadPendingCount()]);
    refreshEditionSilently();
    return;
  }

  const lt = target as OrganizerLeagueTeamItem;
  const ok = await store.removeTeamFromLeague(leagueId.value, lt.id);
  if (!ok) return;
  confirmOpen.value = false;
  confirmTarget.value = null;
  page.value = 1;

  if (mode.value === "add") {
    await Promise.all([loadSidebar(), loadEligible(), loadPendingCount()]);
  } else {
    await Promise.all([loadLeagueTeams(), loadSidebar(), loadPendingCount()]);
  }
  refreshEditionSilently();
};

// ── Roster Sheet Handlers ────────────────────────────────────────────────────
const openRoster = (item: OrganizerLeagueTeamItem) => {
  rosterTarget.value = item;
  rosterOpen.value = true;
};

const handleRosterChanged = () => {
  void loadLeagueTeams();
  refreshEditionSilently();
};

// ── Workspace Switch Guard ───────────────────────────────────────────────────
watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev || prev == null) return;
    clearSearchTimeout();
    confirmOpen.value = false;
    rosterOpen.value = false;
    store.reset();
    void navigateTo("/panel/organizer/leagues");
  },
);

// ── Init & Cleanup ───────────────────────────────────────────────────────────
const initialize = () => {
  if (!canViewTeams.value || !isValidLeagueId.value) return;
  store.reset();
  void loadLeagueTeams();
  void loadPendingCount();
  if (canViewEdition.value) {
    void store.fetchEditionDetail(leagueId.value);
  }
};

watch(leagueId, (next, prev) => {
  if (next === prev || !prev) return;
  mode.value = "list";
  searchInput.value = "";
  appliedSearch.value = "";
  inviteStatusFilter.value = "ALL";
  selectedOrgId.value = "ALL";
  sameAgeCategoryOnly.value = false;
  page.value = 1;
  confirmOpen.value = false;
  rosterOpen.value = false;
  initialize();
});

onMounted(() => {
  initialize();
});

onBeforeUnmount(() => {
  clearSearchTimeout();
  confirmOpen.value = false;
  rosterOpen.value = false;
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- No Permission State -->
    <Card v-if="!canViewTeams" class="gap-0 rounded-4xl py-0 shadow-xs!">
      <CardContent
        class="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <h2 class="text-sm font-bold text-foreground">
          دسترسی به مدیریت تیم‌های لیگ ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت تیم‌های این دوره لیگ، با مالک فضای کاری تماس
          بگیرید.
        </p>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full px-5 text-xs"
        >
          <NuxtLink to="/panel/organizer/leagues">
            بازگشت به دوره‌های لیگ
          </NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <!-- Invalid / Not Found Edition State -->
    <Card
      v-else-if="!isValidLeagueId || store.editionNotFound"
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
        <h2 class="text-sm font-bold text-foreground">
          دوره لیگ مورد نظر یافت نشد
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          این دوره لیگ وجود ندارد یا متعلق به برگزارکننده فعال فعلی نیست.
        </p>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full px-5 text-xs"
        >
          <NuxtLink to="/panel/organizer/leagues">
            بازگشت به دوره‌های لیگ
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
          در حالت تعلیق امکان دعوت، افزودن، حذف تیم یا ویرایش ترکیب غیرفعال
          است و فقط مشاهده اطلاعات ممکن خواهد بود.
        </AlertDescription>
      </Alert>

      <!-- Context Header & Mode Switcher -->
      <LeagueTeamsHeaderCard
        :edition="store.editionDetail"
        :loading="store.editionLoading"
        :teams-total="
          mode === 'add'
            ? store.sidebarTotal
            : store.leagueTeamMeta.total || store.editionDetail?.teamsCount || 0
        "
        :mode="mode"
        :pending-invites-count="store.pendingInvitesCount"
        :can-create="canCreateTeams"
        :is-suspended="isSuspended"
        :register-lock="store.registerLock"
        :busy="isActionBusy"
        @switch-mode="switchMode"
      />

      <!-- ─── Filter Bar (Always starts from right in RTL) ─── -->
      <div
        class="grid grid-cols-2 items-center gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-start"
      >
        <div class="relative col-span-2 w-full sm:w-64">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="searchInput"
            type="text"
            :placeholder="
              mode === 'invites'
                ? 'جستجوی تیم یا باشگاه...'
                : 'جستجوی نام تیم...'
            "
            :aria-label="
              mode === 'invites' ? 'جستجوی تیم یا باشگاه' : 'جستجوی نام تیم'
            "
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

        <!-- Invite status filter -->
        <Select
          v-if="mode === 'invites'"
          :model-value="inviteStatusFilter"
          @update:model-value="handleInviteStatusChange"
        >
          <SelectTrigger
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3.5 text-xs shadow-xs sm:w-auto sm:min-w-[150px]"
            aria-label="وضعیت دعوت"
          >
            <SelectValue placeholder="همه وضعیت‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="opt in INVITE_STATUS_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>

        <!-- Organization filter combobox (add mode) -->
        <Combobox
          v-if="mode === 'add'"
          v-model="selectedOrgOption"
          by="value"
          dir="rtl"
        >
          <ComboboxAnchor as-child>
            <ComboboxTrigger as-child>
              <Button
                type="button"
                variant="outline"
                class="h-9 w-full min-w-0 cursor-pointer justify-between gap-2 rounded-xl bg-card px-3.5 text-xs font-normal shadow-xs sm:w-auto sm:min-w-[175px] sm:max-w-[240px]"
                aria-label="فیلتر باشگاه / سازمان"
              >
                <span class="truncate">{{ selectedOrgOption.label }}</span>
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

        <!-- Same age category switch (add mode) -->
        <div
          v-if="mode === 'add'"
          class="flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-border/70 bg-card px-3 shadow-xs sm:w-auto sm:justify-start"
        >
          <Switch
            id="same-age-only-switch"
            :model-value="sameAgeCategoryOnly"
            @update:model-value="handleSameAgeToggle"
          />
          <Label
            for="same-age-only-switch"
            class="cursor-pointer truncate text-xs font-medium text-foreground"
          >
            فقط تیم‌های هم‌رده
          </Label>
        </div>

        <Button
          v-if="
            (mode === 'list' && isListFiltered) ||
            (mode === 'invites' && isInvitesFiltered) ||
            (mode === 'add' && isAddFiltered)
          "
          type="button"
          variant="outline"
          size="sm"
          class="col-span-2 h-9 w-full cursor-pointer rounded-full bg-card px-4 text-xs shadow-xs sm:w-auto"
          @click="clearFilters"
        >
          حذف فیلترها
        </Button>
      </div>

      <!-- ─── MODE 1: Registered League Teams ─── -->
      <template v-if="mode === 'list'">
        <div
          v-if="store.leagueTeamLoading && store.leagueTeamList.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`lt-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex flex-col gap-1.5">
                    <Skeleton class="h-4 w-28 rounded-md" />
                    <Skeleton class="h-3 w-36 rounded-md" />
                  </div>
                </div>
                <Skeleton class="h-8 w-24 rounded-full" />
              </div>
              <Skeleton class="h-9 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </div>

        <Card
          v-else-if="store.leagueTeamList.length === 0"
          class="gap-0 rounded-4xl py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 p-10 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-users class="size-6" aria-hidden="true" />
            </div>
            <template v-if="isListFiltered">
              <h3 class="text-sm font-bold text-foreground">تیمی یافت نشد</h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با عبارت جستجوی فعلی هیچ تیمی در این دوره ثبت نشده است.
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
                هنوز تیمی به این لیگ اضافه نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                می‌توانید برای باشگاه‌های ثبت‌نام‌شده دعوت‌نامه بفرستید یا تیم‌های
                تحت مدیریت خود را مستقیماً اضافه کنید.
              </p>
              <Button
                v-if="canCreateTeams && !isSuspended && !store.registerLock"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="switchMode('add')"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>دعوت / افزودن تیم</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreTeams"
          :loading="store.leagueTeamLoading"
          :show-end-message="store.leagueTeamList.length > PAGE_SIZE"
          end-text="همه تیم‌های این لیگ نمایش داده شد."
          @load-more="loadMore"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <LeagueTeamCard
              v-for="item in store.leagueTeamList"
              :key="item.id"
              :item="item"
              :can-view-roster="canViewRoster"
              :can-delete="canDeleteTeams"
              :is-suspended="isSuspended"
              :removing="store.removingLeagueTeamId === item.id"
              @open-roster="openRoster"
              @remove="openRemoveConfirm"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- ─── MODE 2: Sent Invites ─── -->
      <template v-else-if="mode === 'invites'">
        <div
          v-if="store.inviteLoading && store.inviteList.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`inv-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex flex-col gap-1.5">
                    <Skeleton class="h-4 w-32 rounded-md" />
                    <Skeleton class="h-3 w-40 rounded-md" />
                  </div>
                </div>
                <Skeleton class="h-8 w-24 rounded-full" />
              </div>
              <Skeleton class="h-9 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </div>

        <Card
          v-else-if="store.inviteList.length === 0"
          class="gap-0 rounded-4xl py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 p-10 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-inbox class="size-6" aria-hidden="true" />
            </div>
            <template v-if="isInvitesFiltered">
              <h3 class="text-sm font-bold text-foreground">
                دعوت‌نامه‌ای یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با فیلترهای فعلی دعوت‌نامه‌ای برای این دوره لیگ پیدا نشد.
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
                هنوز دعوت‌نامه‌ای ارسال نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                از طریق بخش «دعوت / افزودن تیم» می‌توانید تیم‌های دلخواه خود را
                به این دوره لیگ دعوت کنید.
              </p>
              <Button
                v-if="canCreateTeams && !isSuspended && !store.registerLock"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="switchMode('add')"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>دعوت / افزودن تیم</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreInvites"
          :loading="store.inviteLoading"
          :show-end-message="store.inviteList.length > PAGE_SIZE"
          end-text="همه دعوت‌نامه‌های ارسالی نمایش داده شد."
          @load-more="loadMore"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <LeagueInviteCard
              v-for="item in store.inviteList"
              :key="item.id"
              :item="item"
              :can-cancel="canCancelInvite"
              :is-suspended="isSuspended"
              :canceling="store.cancelingInviteId === item.id"
              @cancel="openCancelInviteConfirm"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- ─── MODE 3: Invite / Add Eligible Teams + Sticky Sidebar ─── -->
      <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <!-- Main Eligible Teams Column -->
        <div class="lg:col-span-8">
          <div
            v-if="store.eligibleLoading && store.eligibleTeamList.length === 0"
            class="grid grid-cols-1 gap-3 sm:grid-cols-2"
            aria-hidden="true"
          >
            <Card
              v-for="n in 6"
              :key="`elig-skel-${n}`"
              class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
            >
              <CardContent class="flex flex-col gap-3 p-4">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex flex-col gap-1.5">
                    <Skeleton class="h-4 w-28 rounded-md" />
                    <Skeleton class="h-3 w-36 rounded-md" />
                  </div>
                </div>
                <Skeleton class="h-8 w-full rounded-2xl" />
                <Skeleton class="h-8.5 w-full rounded-full" />
              </CardContent>
            </Card>
          </div>

          <Card
            v-else-if="store.eligibleTeamList.length === 0"
            class="gap-0 rounded-4xl py-0 shadow-xs!"
          >
            <CardContent
              class="flex flex-col items-center justify-center gap-3 p-10 text-center"
            >
              <div
                class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <icon-users class="size-6" aria-hidden="true" />
              </div>
              <h3 class="text-sm font-bold text-foreground">
                تیم واجد شرایطی یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                {{
                  isAddFiltered
                    ? "با فیلترهای انتخاب‌شده تیم واجد شرایط دیگری پیدا نشد."
                    : "در حال حاضر تیم واجد شرایط دیگری برای دعوت در این دوره وجود ندارد."
                }}
              </p>
              <Button
                v-if="isAddFiltered"
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilters"
              >
                حذف فیلترها
              </Button>
            </CardContent>
          </Card>

          <InfiniteScroll
            v-else
            :has-more="hasMoreEligible"
            :loading="store.eligibleLoading"
            :show-end-message="store.eligibleTeamList.length > PAGE_SIZE"
            end-text="همه تیم‌های واجد شرایط نمایش داده شد."
            @load-more="loadMore"
          >
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <EligibleTeamCard
                v-for="item in store.eligibleTeamList"
                :key="item.team.id"
                :item="item"
                :register-lock="store.registerLock"
                :is-suspended="isSuspended"
                :edition-id="leagueId"
                :can-view-registrations="canViewRegistrations"
                :adding="store.addingTeamId === item.team.id"
                :busy="isActionBusy"
                @add="openAddConfirm"
              />
            </div>
          </InfiniteScroll>
        </div>

        <!-- Sticky Sidebar: Already Registered Teams -->
        <aside class="lg:col-span-4">
          <Card class="gap-0 rounded-3xl py-0 shadow-xs! lg:sticky lg:top-20">
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-xs font-bold text-foreground">
                  تیم‌های ثبت‌شده در این دوره
                </h3>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ store.sidebarTotal }}
                </Badge>
              </div>

              <div
                v-if="store.sidebarLoading && store.sidebarTeamList.length === 0"
                class="flex flex-col gap-2"
                aria-hidden="true"
              >
                <Skeleton
                  v-for="n in 4"
                  :key="`sb-skel-${n}`"
                  class="h-14 w-full rounded-2xl"
                />
              </div>

              <div
                v-else-if="store.sidebarTeamList.length === 0"
                class="rounded-2xl border border-dashed border-border/80 py-8 text-center text-xs text-muted-foreground"
              >
                هنوز تیمی اضافه نشده است
              </div>

              <div
                v-else
                class="flex max-h-[65vh] flex-col gap-2 overflow-y-auto pl-0.5"
              >
                <div
                  v-for="lt in store.sidebarTeamList"
                  :key="lt.id"
                  class="flex items-center justify-between gap-2.5 rounded-2xl border border-border/70 bg-muted/30 p-2.5"
                >
                  <div class="flex min-w-0 flex-1 items-center gap-2.5">
                    <div
                      class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-card"
                    >
                      <img
                        v-if="lt.team?.logoUrl"
                        :src="lt.team.logoUrl"
                        :alt="`لوگوی ${lt.team.name}`"
                        class="h-full w-full object-cover"
                      />
                      <icon-users
                        v-else
                        class="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="truncate text-xs font-semibold text-foreground">
                        {{ lt.team?.name ?? "—" }}
                      </div>
                      <div class="truncate text-[10.5px] text-muted-foreground">
                        {{ lt.organization?.name ?? "—" }}
                      </div>
                    </div>
                  </div>

                  <template v-if="canDeleteTeams">
                    <Tooltip v-if="lt.unregisterLock">
                      <TooltipTrigger as-child>
                        <span class="inline-flex shrink-0">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            disabled
                            class="size-7.5 rounded-full opacity-60"
                            aria-label="حذف از لیگ غیرفعال"
                          >
                            <icon-trash class="size-3.5" aria-hidden="true" />
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        {{ lt.unregisterLock.message }}
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip v-else>
                      <TooltipTrigger as-child>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          :disabled="isSuspended || isActionBusy"
                          class="size-7.5 shrink-0 cursor-pointer rounded-full"
                          aria-label="حذف از لیگ"
                          @click="openRemoveConfirm(lt)"
                        >
                          <Spinner
                            v-if="store.removingLeagueTeamId === lt.id"
                            class="size-3"
                          />
                          <icon-trash
                            v-else
                            class="size-3.5"
                            aria-hidden="true"
                          />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top">حذف از لیگ</TooltipContent>
                    </Tooltip>
                  </template>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      <!-- Action Confirm Dialog (Add / Invite / Remove / Cancel Invite) -->
      <TeamActionConfirmDialog
        v-model:open="confirmOpen"
        :type="confirmType"
        :target="confirmTarget"
        :submitting="isActionBusy"
        @confirm="handleConfirm"
      />

      <!-- Roster Management Sheet -->
      <LeagueTeamRosterSheet
        v-model:open="rosterOpen"
        :edition-id="leagueId"
        :league-team="rosterTarget"
        :is-finished-league="isFinishedLeague"
        :is-suspended="isSuspended"
        @changed="handleRosterChanged"
      />
    </template>
  </div>
</template>
