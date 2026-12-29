<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useOrganizerLeagueTeamsStore } from "~/store/organizer/league-teams";
import type {
  OrganizerLeagueTeamItem,
  RosterCandidateItem,
  TeamMemberRoleValue,
} from "~/store/organizer/league-teams/state";

const props = defineProps<{
  open: boolean;
  editionId: number;
  leagueTeam: OrganizerLeagueTeamItem | null;
  isFinishedLeague: boolean;
  isSuspended: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "changed"): void;
}>();

const dropdownStore = useDropdownStore();
const store = useOrganizerLeagueTeamsStore();
const { hasPermission } = useOrganizerPermission();

const canCreateRoster = computed(() => hasPermission("league-roster.create"));
const canDeleteRoster = computed(() => hasPermission("league-roster.delete"));

const ROSTER_PAGE_SIZE = 20;
const searchInput = ref("");
const appliedSearch = ref("");
const selectedRole = ref<"ALL" | TeamMemberRoleValue>("ALL");
const page = ref(1);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const clearSearchTimeout = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
    searchTimeout = null;
  }
};

const activeRole = computed<TeamMemberRoleValue | null>(() =>
  selectedRole.value === "ALL" ? null : selectedRole.value,
);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(store.rosterMeta.total / ROSTER_PAGE_SIZE)),
);

const sheetTitle = computed(() =>
  props.leagueTeam?.team?.name
    ? `مدیریت ترکیب «${props.leagueTeam.team.name}»`
    : "مدیریت ترکیب تیم",
);

const sheetDescription = computed(() =>
  props.isFinishedLeague
    ? "ترکیب نهایی ثبت‌شده این تیم در دوره تمام‌شده (اسنپ‌شات فقط‌خواندنی)"
    : "انتخاب بازیکنان و مربیان از میان اعضای فعال راستر باشگاه برای این دوره لیگ",
);

const loadRoster = async () => {
  if (!props.leagueTeam || !props.editionId) return;
  if (props.isFinishedLeague) {
    await store.fetchRosterMembersSnapshot(props.editionId, props.leagueTeam.id, {
      role: activeRole.value,
      search: appliedSearch.value || undefined,
    });
    return;
  }
  await store.fetchRosterCandidates(props.editionId, props.leagueTeam.id, {
    page: page.value,
    pageSize: ROSTER_PAGE_SIZE,
    role: activeRole.value,
    search: appliedSearch.value || undefined,
  });
};

watch(
  () => [props.open, props.leagueTeam?.id] as const,
  ([isOpen, teamId]) => {
    clearSearchTimeout();
    if (isOpen && teamId) {
      searchInput.value = "";
      appliedSearch.value = "";
      selectedRole.value = "ALL";
      page.value = 1;
      void dropdownStore.fetchTeamMemberRoleOptions();
      void loadRoster();
    } else if (!isOpen) {
      store.resetRoster();
    }
  },
);

watch(searchInput, (value) => {
  clearSearchTimeout();
  const next = value.trim();
  if (next === appliedSearch.value) return;
  searchTimeout = setTimeout(() => {
    appliedSearch.value = next;
    page.value = 1;
    if (props.open && props.leagueTeam) {
      void loadRoster();
    }
  }, 300);
});

const handleRoleChange = (value: unknown) => {
  const next: "ALL" | TeamMemberRoleValue =
    value === "PLAYER" || value === "COACH" ? value : "ALL";
  if (selectedRole.value === next) return;
  selectedRole.value = next;
  page.value = 1;
  void loadRoster();
};

const clearSearch = () => {
  clearSearchTimeout();
  searchInput.value = "";
  appliedSearch.value = "";
  page.value = 1;
  void loadRoster();
};

const goToPage = (nextPage: number) => {
  if (nextPage < 1 || nextPage > totalPages.value || nextPage === page.value) {
    return;
  }
  page.value = nextPage;
  void loadRoster();
};

const personKey = (person: RosterCandidateItem): number =>
  Number(person.teamMemberId ?? person.leagueTeamMemberId ?? person.userId);

const roleLabel = (person: RosterCandidateItem) => {
  if (person.isHeadCoach) return "سرمربی";
  if (person.role === "COACH") return "مربی";
  return "بازیکن";
};

const isRowLocked = (person: RosterCandidateItem): boolean => {
  if (props.isFinishedLeague || props.isSuspended || Boolean(store.rosterLock)) {
    return true;
  }
  if (person.selected) {
    return !canDeleteRoster.value;
  }
  if (person.role !== "COACH" && Boolean(store.addPlayersLock)) {
    return true;
  }
  return !person.eligible || !canCreateRoster.value;
};

const rowActionTooltip = (person: RosterCandidateItem): string => {
  if (props.isFinishedLeague) return "در دوره‌های تمام‌شده فقط مشاهده مجاز است";
  if (props.isSuspended) return "برگزارکننده معلق است";
  if (store.rosterLock?.message) return store.rosterLock.message;
  if (person.selected) {
    return canDeleteRoster.value ? "حذف از ترکیب" : "عدم دسترسی به حذف عضو";
  }
  if (person.role !== "COACH" && store.addPlayersLock?.message) {
    return store.addPlayersLock.message;
  }
  if (!person.eligible && person.ineligibility?.message) {
    return person.ineligibility.message;
  }
  if (!canCreateRoster.value) return "عدم دسترسی به افزودن عضو";
  return "افزودن به ترکیب";
};

const handleToggle = async (person: RosterCandidateItem) => {
  if (!props.leagueTeam || isRowLocked(person) || store.togglingMemberKey !== null) {
    return;
  }
  const key = personKey(person);
  if (person.selected) {
    if (!person.leagueTeamMemberId) return;
    const ok = await store.removeRosterMember(
      props.editionId,
      props.leagueTeam.id,
      person.leagueTeamMemberId,
      key,
    );
    if (!ok) return;
  } else {
    if (!person.teamMemberId) return;
    const ok = await store.addRosterMember(
      props.editionId,
      props.leagueTeam.id,
      person.teamMemberId,
      key,
    );
    if (!ok) return;
  }
  await loadRoster();
  emit("changed");
};

const initials = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  return parts.length === 1
    ? (parts[0]?.slice(0, 2) ?? "؟")
    : `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`;
};

onBeforeUnmount(() => {
  clearSearchTimeout();
});
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    side="left"
    sheet-content-class="w-full sm:max-w-xl p-0 gap-0"
    drawer-content-class="h-[92vh] max-h-[92vh] rounded-t-3xl"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-col gap-3.5 p-4 sm:p-5">
      <!-- Finished Snapshot Badge -->
      <div v-if="isFinishedLeague" class="flex items-center">
        <Badge
          variant="secondary"
          class="rounded-full bg-muted px-3 py-1 text-[11px] font-semibold text-foreground/85"
        >
          اسنپ‌شات ثبت‌شده (فقط‌خواندنی)
        </Badge>
      </div>

      <!-- Roster / Capacity Lock Alert -->
      <Alert
        v-if="store.rosterLock"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 py-2.5 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertDescription
          class="text-[11.5px] leading-5 text-amber-900 dark:text-amber-200"
        >
          {{ store.rosterLock.message }}
        </AlertDescription>
      </Alert>
      <Alert
        v-else-if="store.addPlayersLock"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 py-2.5 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertDescription
          class="text-[11.5px] leading-5 text-amber-900 dark:text-amber-200"
        >
          {{ store.addPlayersLock.message }}
        </AlertDescription>
      </Alert>

      <!-- Live Players Counter & Issues Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-3.5 py-2.5 text-xs"
      >
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-muted-foreground">بازیکنان انتخاب‌شده:</span>
          <strong class="font-bold text-foreground">
            {{ store.rosterPlayersCount }}
          </strong>
          <span v-if="store.rosterMaxPlayers !== null" class="text-foreground/80">
            از {{ store.rosterMaxPlayers }}
          </span>
          <span
            v-if="store.rosterMinPlayers !== null"
            class="text-[11px] text-muted-foreground"
          >
            (حداقل مجاز: {{ store.rosterMinPlayers }})
          </span>
        </div>

        <div v-if="store.rosterIssues.length > 0" class="flex flex-wrap gap-1.5">
          <Badge
            v-for="issue in store.rosterIssues"
            :key="issue.code"
            variant="secondary"
            class="rounded-full bg-amber-100/90 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            {{ issue.message }}
          </Badge>
        </div>
      </div>

      <!-- Filters Row -->
      <div
        class="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-start"
      >
        <div class="relative col-span-2 w-full sm:min-w-44 sm:flex-1">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="searchInput"
            type="text"
            placeholder="جستجوی نام یا موبایل..."
            aria-label="جستجوی نام یا موبایل"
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
          :model-value="selectedRole"
          @update:model-value="handleRoleChange"
        >
          <SelectTrigger
            size="sm"
            class="h-9 w-full min-w-0 rounded-xl bg-card px-3 text-xs shadow-xs sm:w-36"
            aria-label="فیلتر نقش"
          >
            <SelectValue placeholder="همه نقش‌ها" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" class="text-xs">همه نقش‌ها</SelectItem>
            <SelectItem
              v-for="opt in dropdownStore.teamMemberRoleOptions"
              :key="opt.value"
              :value="opt.value"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- Loading Skeletons -->
      <div v-if="store.rosterLoading" class="flex flex-col gap-2" aria-hidden="true">
        <div
          v-for="n in 6"
          :key="`roster-skel-${n}`"
          class="flex items-center gap-3 rounded-2xl border border-border/60 p-3"
        >
          <Skeleton class="size-10 shrink-0 rounded-full" />
          <div class="flex flex-1 flex-col gap-1.5">
            <Skeleton class="h-3.5 w-32 rounded-md" />
            <Skeleton class="h-3 w-44 rounded-md" />
          </div>
          <Skeleton class="size-8 shrink-0 rounded-full" />
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="store.rosterItems.length === 0"
        class="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border/80 py-12 text-center"
      >
        <icon-users class="size-7 text-muted-foreground/70" aria-hidden="true" />
        <p class="text-xs font-medium text-muted-foreground">
          عضوی برای این تیم یافت نشد
        </p>
      </div>

      <!-- Member Rows -->
      <div v-else class="flex flex-col gap-2">
        <div
          v-for="person in store.rosterItems"
          :key="personKey(person)"
          class="flex items-center gap-3 rounded-2xl border p-3 transition-colors"
          :class="[
            person.selected
              ? 'border-emerald-500/70 bg-emerald-50/60 dark:border-emerald-700/70 dark:bg-emerald-950/25'
              : 'border-border/70 bg-card',
            isRowLocked(person) && !person.selected ? 'opacity-65' : '',
          ]"
        >
          <Avatar class="size-10 shrink-0 border border-border/60">
            <AvatarImage
              v-if="person.avatarUrl"
              :src="person.avatarUrl"
              :alt="person.fullName"
            />
            <AvatarFallback class="text-xs font-semibold">
              {{ initials(person.fullName) }}
            </AvatarFallback>
          </Avatar>

          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="truncate text-xs font-bold text-foreground">
              {{ person.fullName }}
            </div>

            <div
              class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground"
            >
              <span v-if="person.phone" dir="ltr">{{ person.phone }}</span>
              <span v-if="person.birthDate">تولد: {{ person.birthDate }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
              <Badge
                variant="secondary"
                class="rounded-full px-2 py-0.5 text-[10px] font-medium"
              >
                {{ roleLabel(person) }}
              </Badge>

              <Badge
                v-if="person.jerseyNumber != null"
                variant="outline"
                class="rounded-full px-2 py-0.5 text-[10px] font-medium"
              >
                شماره {{ person.jerseyNumber }}
              </Badge>

              <Badge
                v-if="!person.eligible && !person.selected && person.ineligibility"
                variant="secondary"
                class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                :class="
                  person.ineligibility.severity === 'BLOCKER'
                    ? 'bg-red-100/80 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                    : 'bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                "
              >
                {{ person.ineligibility.message }}
              </Badge>
            </div>
          </div>

          <Tooltip>
            <TooltipTrigger as-child>
              <span class="inline-flex shrink-0">
                <Button
                  type="button"
                  :variant="person.selected ? 'default' : 'outline'"
                  size="icon-sm"
                  :disabled="
                    isRowLocked(person) || store.togglingMemberKey !== null
                  "
                  :class="
                    person.selected
                      ? 'size-8.5 cursor-pointer rounded-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60'
                      : 'size-8.5 cursor-pointer rounded-full disabled:opacity-50'
                  "
                  :aria-label="
                    person.selected ? 'حذف از ترکیب' : 'افزودن به ترکیب'
                  "
                  @click="handleToggle(person)"
                >
                  <Spinner
                    v-if="store.togglingMemberKey === personKey(person)"
                    class="size-3.5"
                  />
                  <icon-check
                    v-else-if="person.selected"
                    class="size-4"
                    aria-hidden="true"
                  />
                  <icon-plus v-else class="size-4" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ rowActionTooltip(person) }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <!-- Pagination inside sheet (non-FINISHED mode) -->
      <div
        v-if="!isFinishedLeague && store.rosterMeta.total > ROSTER_PAGE_SIZE"
        class="flex items-center justify-between border-t border-border/60 pt-3 text-xs"
      >
        <span class="text-muted-foreground">
          صفحه {{ page }} از {{ totalPages }} ({{ store.rosterMeta.total }} عضو)
        </span>
        <div class="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="page <= 1 || store.rosterLoading"
            class="h-8 cursor-pointer rounded-full px-3 text-xs"
            @click="goToPage(page - 1)"
          >
            قبلی
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="page >= totalPages || store.rosterLoading"
            class="h-8 cursor-pointer rounded-full px-3 text-xs"
            @click="goToPage(page + 1)"
          >
            بعدی
          </Button>
        </div>
      </div>
    </div>
  </LayoutResponsiveSheet>
</template>
