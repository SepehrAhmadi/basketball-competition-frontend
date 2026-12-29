<template>
  <div class="mt-2 px-3!">
    <!-- Team Detail -->
    <!-- Skeleton content: shown while team detail is loading -->
    <Card
      v-if="isDetailLoading"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      aria-hidden="true"
    >
      <CardContent>
        <div class="w-full flex justify-start items-center gap-3">
          <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
          <div class="flex flex-col gap-1">
            <Skeleton class="h-6 w-36 rounded-md" />
            <Skeleton class="h-5.25 w-28 rounded-md" />
            <Skeleton class="h-5.25 w-32 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>
    <!-- Real content: shown after team detail is loaded -->
    <Card v-else class="card-decor w-full shadow-xs! rounded-4xl py-5 gap-4">
      <CardContent>
        <div class="w-full flex justify-start items-center gap-3">
          <div
            class="shrink-0 w-20 h-20 rounded-full border border-gray-300 bg-primary"
          >
            <img
              v-if="activeTeamLogo"
              :src="activeTeamLogo"
              alt="لوگوی تیم"
              class="object-cover w-full h-full rounded-full"
            />
            <img
              v-else
              :src="teamLogo"
              alt="لوگوی تیم"
              class="object-cover w-full h-full rounded-full p-2"
            />
          </div>
          <div class="w-full flex-1 flex justify-between items-start gap-2">
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap justify-start items-center gap-2">
                <div class="text-[14px]">
                  {{ activeTeamName }}
                </div>
                <span
                  v-if="isPendingRequestMode"
                  class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5"
                  :class="
                    isPendingInvite
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  "
                >
                  {{
                    isPendingInvite
                      ? "دعوت به لیگ (در انتظار تایید شما)"
                      : "در انتظار تایید ثبت‌نام"
                  }}
                </span>
                <span
                  v-else-if="effectiveLeagueStatus"
                  :class="
                    cn(
                      'w-fit text-[8px] font-semibold rounded-full px-2 py-0.5',
                      getLeagueStatusClass(effectiveLeagueStatus),
                    )
                  "
                >
                  {{ getLeagueStatusLabel(effectiveLeagueStatus) }}
                </span>
              </div>

              <div
                v-if="activeOrganizationName"
                class="text-[11px] text-gray-600 dark:text-gray-300"
              >
                {{ activeOrganizationName }}
              </div>
            </div>
            <AlertDialog v-if="isPendingRequestMode && pendingRequest?.can?.cancel" v-model:open="cancelRequestDialogOpen">
              <AlertDialogTrigger as-child>
                <Button
                  class="text-[10px] rounded-xl border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 cursor-pointer"
                  size="sm"
                  variant="outline"
                  aria-label="لغو درخواست ثبت‌نام"
                >
                  لغو درخواست
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent dir="rtl">
                <AlertDialogHeader>
                  <AlertDialogTitle>لغو درخواست ثبت‌نام</AlertDialogTitle>
                  <AlertDialogDescription>
                    آیا از لغو درخواست ثبت‌نام تیم «{{ activeTeamName }}» در این دوره
                    مطمئن هستید؟
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel :disabled="handlerStore.loadingBtn">انصراف</AlertDialogCancel>
                  <AlertDialogAction
                    class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
                    :disabled="handlerStore.loadingBtn"
                    @click.prevent="confirmCancelPendingRequest"
                  >
                    <Spinner v-if="handlerStore.loadingBtn" />
                    <span v-else>بله، لغو شود</span>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <AlertDialog v-else-if="!isPendingRequestMode && teamDetail?.can?.unregister">
              <AlertDialogTrigger as-child>
                <Button
                  class="text-[10px]"
                  size="sm"
                  variant="outline"
                  aria-label="حذف تیم از لیگ"
                >
                  <icon-trash class="size-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>حذف تیم از لیگ</AlertDialogTitle>
                  <AlertDialogDescription>
                    آیا از حذف «{{ teamDetail?.team?.name }}» از این لیگ مطمئن
                    هستید؟
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>انصراف</AlertDialogCancel>
                  <AlertDialogAction
                    class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
                    :disabled="handlerStore.loadingBtn"
                    @click="confirmDelete"
                  >
                    <Spinner v-if="handlerStore.loadingBtn" />
                    <span v-else>حذف</span>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Pending Request / Invite Info (shown instead of roster until approved) -->
    <Card
      v-if="!isDetailLoading && isPendingRequestMode"
      class="mt-4 w-full shadow-xs! rounded-4xl py-4"
    >
      <CardContent class="px-5 flex flex-col gap-2.5 text-[11px]">
        <div
          class="rounded-2xl px-3 py-2.5 leading-relaxed"
          :class="
            isPendingInvite
              ? 'text-purple-800 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/30'
              : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30'
          "
        >
          <template v-if="pendingRequest && isPendingInvite">
            برگزارکننده این تیم را به حضور در این دوره لیگ دعوت کرده است؛ با پذیرش دعوت، تیم در لیگ ثبت و مدیریت ترکیب فعال می‌شود.
          </template>
          <template v-else-if="pendingRequest">
            درخواست ثبت‌نام این تیم در انتظار بررسی ادمین است؛ پس از تایید، امکان مدیریت مربیان و بازیکنان دوره فعال می‌شود.
          </template>
          <template v-else>
            درخواست ثبت‌نام مورد نظر یافت نشد یا لغو شده است.
          </template>
        </div>

        <div
          v-if="(pendingRequest?.issues?.length ?? 0) > 0"
          class="flex flex-wrap gap-1.5"
        >
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200 cursor-pointer"
              >
                <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>مشاهده هشدارها ({{ pendingRequest.issues.length }})</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              class="w-72 max-w-[85vw] p-2"
              dir="rtl"
            >
              <div
                v-for="(issue, idx) in pendingRequest.issues"
                :key="`${issue.code}-${idx}`"
                class="flex items-start gap-2 rounded-lg px-2 py-1.5 text-[11px] leading-5"
              >
                <span class="mt-1.5 size-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{{ issue.message }}</span>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div
          v-if="pendingRequest?.note"
          class="text-[10.5px] text-gray-600 dark:text-gray-300 bg-muted/40 rounded-2xl px-3 py-2 leading-relaxed"
        >
          <span class="font-semibold">
            {{ isPendingInvite ? "یادداشت برگزارکننده: " : "یادداشت شما: " }}
          </span>
          {{ pendingRequest.note }}
        </div>

        <div
          v-if="isPendingInvite && pendingRequest?.acceptLock"
          class="rounded-xl border border-amber-300/70 bg-amber-50/90 dark:border-amber-700/50 dark:bg-amber-950/35 px-3 py-1.5 flex items-center gap-1.5 text-[10px] text-amber-800 dark:text-amber-200"
        >
          <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
          <span>{{ pendingRequest.acceptLock.message }}</span>
        </div>

        <div
          v-if="isPendingInvite && (pendingRequest?.can?.accept || pendingRequest?.can?.reject)"
          class="flex items-center gap-2 pt-1"
        >
          <Button
            v-if="pendingRequest?.can?.accept"
            type="button"
            size="sm"
            class="flex-1 h-9 rounded-xl text-[11px] dark:text-white cursor-pointer"
            :disabled="inviteBusy || Boolean(pendingRequest?.acceptLock)"
            @click="handleAcceptPendingInvite"
          >
            <Spinner v-if="inviteBusy" class="size-3.5" />
            <template v-else>
              <icon-check class="size-3.5 ml-1" />
              پذیرش و ثبت تیم
            </template>
          </Button>
          <Button
            v-if="pendingRequest?.can?.reject"
            type="button"
            size="sm"
            variant="outline"
            class="flex-1 h-9 rounded-xl text-[11px] border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            :disabled="inviteBusy"
            @click="rejectInviteDrawerOpen = true"
          >
            <icon-close class="size-3.5 ml-1" />
            رد دعوت
          </Button>
        </div>
      </CardContent>
    </Card>

    <Drawer v-model:open="rejectInviteDrawerOpen">
      <DrawerContent>
        <div dir="rtl">
          <DrawerHeader>
            <DrawerTitle>رد دعوت شرکت در لیگ</DrawerTitle>
            <DrawerDescription>
              آیا از رد دعوت تیم «{{ activeTeamName }}» در این دوره مطمئن هستید؟
            </DrawerDescription>
          </DrawerHeader>
          <div class="px-4 pb-2 flex flex-col gap-1.5">
            <CustomLabel label="توضیح (اختیاری)" />
            <Textarea
              v-model="rejectInviteNote"
              placeholder="در صورت تمایل دلیل رد دعوت را بنویسید..."
              class="custom-input-focus text-[12px]"
              :maxlength="500"
            />
          </div>
          <DrawerFooter>
            <Button
              type="button"
              class="bg-destructive text-white hover:bg-destructive/90"
              :disabled="inviteBusy"
              @click="confirmRejectPendingInvite"
            >
              <Spinner v-if="inviteBusy" />
              <span v-else>تأیید و رد دعوت</span>
            </Button>
            <DrawerClose as-child>
              <Button type="button" variant="outline">انصراف</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>

    <!-- Player Limits & Roster Advisories -->
    <div
      v-if="
        !isDetailLoading &&
        !isPendingRequestMode &&
        (minPlayersPerTeam !== null ||
          maxPlayersPerTeam !== null ||
          rosterIssues.length > 0 ||
          addPlayersLock)
      "
      class="mt-3 rounded-3xl border border-gray-200 dark:border-gray-700 bg-card px-4 py-2.5 flex flex-col gap-1.5"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span class="text-gray-600 dark:text-gray-300">
          بازیکنان انتخاب‌شده:
          <strong class="text-foreground">{{ playersCount }}</strong>
          <template v-if="maxPlayersPerTeam !== null">
            از {{ maxPlayersPerTeam }}
          </template>
        </span>
        <span
          v-if="minPlayersPerTeam !== null"
          class="text-[10px] text-gray-500 dark:text-gray-400"
        >
          حداقل بازیکن مجاز: {{ minPlayersPerTeam }}
        </span>
      </div>

      <div v-if="rosterIssues.length > 0" class="flex flex-wrap gap-1">
        <AdvisoryChip
          v-for="issue in rosterIssues"
          :key="issue.code"
          :advisory="issue"
        />
      </div>

      <div
        v-if="addPlayersLock"
        class="text-[10.5px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-xl px-2.5 py-1.5"
      >
        {{ addPlayersLock.message }}
      </div>
    </div>

    <!-- Rosters -->
    <Tabs v-if="!isPendingRequestMode" v-model="activeTab" dir="rtl" class="mt-4 w-full">
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="COACH"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-users class="size-4" />
          مربیان
        </TabsTrigger>
        <TabsTrigger
          value="PLAYER"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-user class="size-4" />
          بازیکنان
        </TabsTrigger>
      </TabsList>

      <TabsContent
        v-for="section in sections"
        :key="section.role"
        :value="section.role"
        class="mt-3"
      >
        <template v-if="section.loading">
          <Card
            v-for="n in 3"
            :key="`${section.role}-skeleton-${n}`"
            class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
            aria-hidden="true"
          >
            <CardContent class="px-3">
              <div class="flex items-center gap-2">
                <Skeleton class="w-15 h-15 rounded-full shrink-0" />
                <div class="flex-1 flex flex-col gap-1">
                  <Skeleton class="h-5.25 w-28 rounded-md" />
                  <Skeleton class="h-4.5 w-24 rounded-md" />
                </div>
                <Skeleton class="size-8 rounded-full shrink-0" />
              </div>
            </CardContent>
          </Card>
        </template>
        <Card
          v-else-if="section.items.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col justify-center items-center gap-2 py-8 px-4">
            <icon-users class="size-8 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[12px]">
              {{ section.error ? "دسترسی به این بخش ندارید" : section.empty }}
            </p>
          </CardContent>
        </Card>
        <InfiniteScroll
          v-else
          :has-more="section.hasMore"
          :loading="section.loadingMore"
          @load-more="loadMore(section.role)"
        >
          <Card
            v-for="person in section.items"
            :key="personKey(person)"
            :class="
              cn(
                'w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2 transition',
                person.selected && 'border-gray-300',
              )
            "
          >
            <CardContent class="px-3">
              <div class="w-full flex items-center gap-2">
                <div class="relative shrink-0">
                  <div
                    class="w-15 h-15 rounded-full border border-gray-300"
                    :class="person.avatarUrl ? '' : 'bg-primary'"
                  >
                    <img
                      v-if="person.avatarUrl && person.avatarUrl !== null"
                      :src="person.avatarUrl"
                      class="w-full h-full object-cover rounded-full"
                      alt="آواتار"
                    />
                    <img
                      v-else
                      :src="defaultAvatar"
                      class="w-full h-full object-cover rounded-full p-1.5"
                      alt="آواتار"
                    />
                  </div>
                  <span
                    v-if="person.role === 'PLAYER' && person.jerseyNumber != null"
                    class="absolute -bottom-1 -right-1 flex items-center justify-center min-w-6 h-6 px-1 rounded-full bg-primary text-white text-[9px] font-bold border-2 border-white dark:border-gray-900 shadow-sm"
                    dir="ltr"
                  >
                    {{ person.jerseyNumber }}
                  </span>
                </div>
                <div class="flex-1 min-w-0 flex flex-col gap-1">
                  <div class="text-[12px] font-semibold truncate">
                    {{ person.fullName ?? "—" }}
                  </div>
                  <div class="flex flex-wrap items-center gap-1">
                    <span
                      v-if="person.role === 'PLAYER'"
                      class="text-[10px] text-gray-600 dark:text-gray-400 font-semibold"
                    >
                      پیراهن: {{ person.jerseyNumber ?? "—" }}
                    </span>
                    <span
                      v-if="person.isHeadCoach"
                      class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
                    >
                      سرمربی
                    </span>
                    <AdvisoryChip
                      v-if="isManageMode && !person.eligible && !person.selected"
                      :advisory="person.ineligibility"
                    />
                  </div>
                </div>
                <Button
                  v-if="!isLocked(person)"
                  size="icon-sm"
                  class="rounded-full! shrink-0 dark:text-gray-300"
                  :variant="person.selected ? 'default' : 'outline'"
                  :disabled="busyId !== null || handlerStore.loadingBtn"
                  :aria-label="
                    person.selected ? 'حذف از ترکیب' : 'افزودن به ترکیب'
                  "
                  @click="toggle(person)"
                >
                  <icon-spinner
                    v-if="busyId !== null && busyId === personKey(person)"
                    class="size-4 animate-spin"
                  />
                  <icon-check v-else-if="person.selected" class="size-4" />
                  <icon-plus v-else class="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </InfiniteScroll>
      </TabsContent>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import teamLogo from "../../../../../assets/img/icon/team.png";
import defaultAvatar from "../../../../../assets/img/avatar.png";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeagueStore } from "~/store/league";
import { useRequestStore } from "~/store/request";
import { useHandlerStore } from "~/store/handler";

definePageMeta({
  middleware: ["auth", "profile-layout"],
});

const handlerStore = useHandlerStore();
const leagueStore = useLeagueStore();
const requestStore = useRequestStore();
const { leagueTeamDetail: teamDetail, leagueDetail, myEditionRequests } = storeToRefs(leagueStore);

const route = useRoute();
const leagueId = computed(() => String(route.params.slug));
const leagueTeamId = computed(() => String(route.params.leagueTeamId));

const pendingRequestId = computed<number | null>(() => {
  const raw = leagueTeamId.value;
  if (!raw.startsWith("request-")) return null;
  const parsed = Number(raw.slice("request-".length));
  return Number.isFinite(parsed) ? parsed : null;
});
const isPendingRequestMode = computed(() => pendingRequestId.value !== null);
const pendingRequest = computed(
  () =>
    myEditionRequests.value.find(
      (r: any) => Number(r.id) === pendingRequestId.value,
    ) ?? null,
);
const activeTeamLogo = computed(() =>
  isPendingRequestMode.value
    ? pendingRequest.value?.team?.logoUrl
    : teamDetail.value?.team?.logoUrl,
);
const activeTeamName = computed(() =>
  isPendingRequestMode.value
    ? (pendingRequest.value?.team?.name ?? "—")
    : (teamDetail.value?.team?.name ?? "—"),
);
const activeOrganizationName = computed(() =>
  isPendingRequestMode.value
    ? pendingRequest.value?.organization?.name
    : teamDetail.value?.organization?.name,
);
const cancelRequestDialogOpen = ref(false);
const rejectInviteDrawerOpen = ref(false);
const rejectInviteNote = ref("");
const isPendingInvite = computed(
  () => pendingRequest.value?.direction === "ORGANIZER_INVITE",
);
const inviteBusy = computed(
  () =>
    pendingRequestId.value !== null &&
    requestStore.actionLoadingKey ===
      `LEAGUE_REGISTRATION-${pendingRequestId.value}`,
);

const PAGE_SIZE = 15;
const isDetailLoading = ref(true);
const busyId = ref<number | null>(null);
const activeTab = ref<"COACH" | "PLAYER">("COACH");
const playersCount = ref<number>(0);
const minPlayersPerTeam = ref<number | null>(null);
const maxPlayersPerTeam = ref<number | null>(null);
const rosterIssues = ref<any[]>([]);
const addPlayersLock = ref<any>(null);

const createRoleState = () => ({
  items: [] as any[],
  total: 0,
  page: 1,
  loading: true,
  loadingMore: false,
  initialized: false,
  error: false,
});

const roleState = reactive<Record<"COACH" | "PLAYER", ReturnType<typeof createRoleState>>>({
  COACH: createRoleState(),
  PLAYER: createRoleState(),
});

const sections = computed(() => [
  {
    role: "COACH" as const,
    title: "مربیان",
    empty: "مربی‌ای برای این تیم ثبت نشده است",
    items: roleState.COACH.items,
    loading: roleState.COACH.loading,
    loadingMore: roleState.COACH.loadingMore,
    error: roleState.COACH.error,
    hasMore: roleState.COACH.items.length < roleState.COACH.total,
  },
  {
    role: "PLAYER" as const,
    title: "بازیکنان",
    empty: "بازیکنی برای این تیم ثبت نشده است",
    items: roleState.PLAYER.items,
    loading: roleState.PLAYER.loading,
    loadingMore: roleState.PLAYER.loadingMore,
    error: roleState.PLAYER.error,
    hasMore: roleState.PLAYER.items.length < roleState.PLAYER.total,
  },
]);

const { getLeagueStatusLabel, getLeagueStatusClass } = useLeagueFormatters();

// Manage mode: edition in REGISTRATION + backend allows roster management.
// Status source is teamDetail.edition.status with leagueDetail.status fallback.
const effectiveLeagueStatus = computed(
  () => teamDetail.value?.edition?.status ?? leagueDetail.value?.status ?? null,
);
const isManageMode = computed(
  () =>
    effectiveLeagueStatus.value === "REGISTRATION" &&
    teamDetail.value?.can?.manageRoster === true,
);

// The backend is the source of truth: team-level `can` plus per-row `canToggle`.
const isLocked = (person: any): boolean => {
  if (teamDetail.value?.can?.manageRoster !== true || person.canToggle !== true) {
    return true;
  }
  if (!person.selected && person.role !== "COACH" && addPlayersLock.value) {
    return true;
  }
  return false;
};

const loadDetail = async () => {
  await leagueStore.getLeagueTeamById(leagueId.value, leagueTeamId.value);
};

const fetchRoleRoster = async (
  role: "COACH" | "PLAYER",
  { page = 1, append = false }: { page?: number; append?: boolean } = {},
) => {
  const state = roleState[role];
  if (append) {
    state.loadingMore = true;
  } else {
    state.loading = true;
  }

  try {
    const query = { role, page, pageSize: PAGE_SIZE };
    const data = isManageMode.value
      ? await leagueStore.getMemberCandidates(
          leagueId.value,
          leagueTeamId.value,
          query,
        )
      : await leagueStore.getLeagueTeamMembers(
          leagueId.value,
          leagueTeamId.value,
          query,
        );

    state.error = !data;
    if (data) {
      if (typeof data.playersCount === "number") playersCount.value = data.playersCount;
      if (data.minPlayersPerTeam !== undefined) minPlayersPerTeam.value = data.minPlayersPerTeam ?? null;
      if (data.maxPlayersPerTeam !== undefined) maxPlayersPerTeam.value = data.maxPlayersPerTeam ?? null;
      if (Array.isArray(data.issues)) rosterIssues.value = data.issues;
      if (data.addPlayersLock !== undefined) addPlayersLock.value = data.addPlayersLock ?? null;
    }
    const incoming = data?.items ?? [];
    if (append) {
      const existingIds = new Set(
        state.items.map((p: any) =>
          Number(p.teamMemberId ?? p.leagueTeamMemberId ?? p.userId),
        ),
      );
      incoming.forEach((p: any) => {
        const key = Number(p.teamMemberId ?? p.leagueTeamMemberId ?? p.userId);
        if (!existingIds.has(key)) {
          state.items.push(p);
        }
      });
    } else {
      state.items = incoming;
    }
    state.total = data?.total ?? state.items.length;
    state.initialized = true;
  } finally {
    if (append) {
      state.loadingMore = false;
    } else {
      state.loading = false;
    }
  }
};

const loadMore = (role: "COACH" | "PLAYER") => {
  const state = roleState[role];
  if (state.loading || state.loadingMore || state.items.length >= state.total) {
    return;
  }
  state.page += 1;
  fetchRoleRoster(role, { page: state.page, append: true });
};

const refreshRole = async (role: "COACH" | "PLAYER") => {
  const state = roleState[role];
  const pagesToLoad = Math.max(1, state.page);
  const fetcher = (p: number) =>
    isManageMode.value
      ? leagueStore.getMemberCandidates(leagueId.value, leagueTeamId.value, {
          role,
          page: p,
          pageSize: PAGE_SIZE,
        })
      : leagueStore.getLeagueTeamMembers(leagueId.value, leagueTeamId.value, {
          role,
          page: p,
          pageSize: PAGE_SIZE,
        });

  const results = await Promise.all(
    Array.from({ length: pagesToLoad }, (_, idx) => fetcher(idx + 1)),
  );
  const merged: any[] = [];
  const seen = new Set<number>();
  let latestTotal = 0;
  for (const data of results) {
    if (!data) continue;
    if (typeof data.playersCount === "number") playersCount.value = data.playersCount;
    if (data.minPlayersPerTeam !== undefined) minPlayersPerTeam.value = data.minPlayersPerTeam ?? null;
    if (data.maxPlayersPerTeam !== undefined) maxPlayersPerTeam.value = data.maxPlayersPerTeam ?? null;
    if (Array.isArray(data.issues)) rosterIssues.value = data.issues;
    if (data.addPlayersLock !== undefined) addPlayersLock.value = data.addPlayersLock ?? null;
    latestTotal = data.total ?? latestTotal;
    for (const item of data.items ?? []) {
      const id = Number(item.teamMemberId ?? item.leagueTeamMemberId ?? item.userId);
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(item);
      }
    }
  }
  state.items = merged;
  state.total = latestTotal || merged.length;
};

watch(activeTab, (tab) => {
  if (!isDetailLoading.value && !roleState[tab].initialized) {
    fetchRoleRoster(tab);
  }
});

const personKey = (p: any): number =>
  Number(p.teamMemberId ?? p.leagueTeamMemberId ?? p.id ?? p.userId);

const toggle = async (person: any) => {
  if (isLocked(person) || busyId.value !== null || handlerStore.loadingBtn) {
    return;
  }
  busyId.value = personKey(person);
  const role: "COACH" | "PLAYER" =
    person.role === "COACH" ? "COACH" : "PLAYER";
  try {
    if (person.selected) {
      if (person.leagueTeamMemberId == null) return;
      await leagueStore.removeMember(
        leagueId.value,
        leagueTeamId.value,
        person.leagueTeamMemberId,
      );
    } else {
      if (person.teamMemberId == null) return;
      await leagueStore.addMembers(leagueId.value, leagueTeamId.value, {
        teamMemberIds: [person.teamMemberId],
      });
    }
    // Refresh rows (new member ids, lock state) and the member count.
    await Promise.all([loadDetail(), refreshRole(role)]);
  } finally {
    busyId.value = null;
  }
};

const confirmDelete = async () => {
  if (handlerStore.loadingBtn) return;
  const seriesId =
    teamDetail.value?.edition?.series?.id ?? leagueDetail.value?.series?.id;
  await leagueStore.unregisterTeam(leagueId.value, leagueTeamId.value);
  if (handlerStore.checkAlert !== 2) {
    if (seriesId != null) {
      navigateTo({
        path: `/profile/league/${seriesId}`,
        query: { editionId: leagueId.value },
      });
    } else {
      navigateTo("/profile");
    }
  }
};

const confirmCancelPendingRequest = async () => {
  if (handlerStore.loadingBtn || pendingRequestId.value == null) return;
  const seriesId =
    pendingRequest.value?.edition?.series?.id ?? leagueDetail.value?.series?.id;
  const updated = await leagueStore.cancelEditionRegistrationRequest(
    leagueId.value,
    pendingRequestId.value,
  );
  if (updated) {
    cancelRequestDialogOpen.value = false;
    if (seriesId != null) {
      navigateTo({
        path: `/profile/league/${seriesId}`,
        query: { editionId: leagueId.value },
      });
    } else {
      navigateTo("/profile/leagues");
    }
  }
};

const handleAcceptPendingInvite = async () => {
  if (pendingRequestId.value == null || inviteBusy.value) return;
  const updated = await requestStore.acceptLeagueInvite(pendingRequestId.value);
  if (updated?.resultingLeagueTeamId) {
    navigateTo(
      `/profile/league/${leagueId.value}/team/${updated.resultingLeagueTeamId}`,
      { replace: true },
    );
  }
};

const confirmRejectPendingInvite = async () => {
  if (pendingRequestId.value == null || inviteBusy.value) return;
  const seriesId =
    pendingRequest.value?.edition?.series?.id ?? leagueDetail.value?.series?.id;
  const updated = await requestStore.rejectLeagueInvite(
    pendingRequestId.value,
    rejectInviteNote.value,
  );
  if (updated) {
    rejectInviteDrawerOpen.value = false;
    rejectInviteNote.value = "";
    if (seriesId != null) {
      navigateTo({
        path: `/profile/league/${seriesId}`,
        query: { editionId: leagueId.value },
      });
    } else {
      navigateTo("/profile/leagues");
    }
  }
};

onMounted(async () => {
  leagueStore.leagueTeamDetail = null;
  leagueStore.getLeagueById(leagueId.value);
  if (isPendingRequestMode.value) {
    await leagueStore
      .getMyEditionRequests(leagueId.value)
      .finally(() => (isDetailLoading.value = false));
    return;
  }
  // Detail first: roster mode depends on league status + can.manageRoster.
  await loadDetail().finally(() => (isDetailLoading.value = false));
  await fetchRoleRoster(activeTab.value);
});
</script>
