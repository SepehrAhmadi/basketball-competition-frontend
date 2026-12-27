<template>
  <div>
    <Tabs v-model="activeSubTab" dir="rtl" class="w-full">
      <TabsList
        class="w-full h-10 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="incoming"
          class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <span>دریافتی‌ها</span>
          <span
            v-if="requestStore.incomingPendingCount > 0"
            class="min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold inline-flex items-center justify-center leading-none"
          >
            {{ requestStore.incomingPendingCount }}
          </span>
        </TabsTrigger>
        <TabsTrigger
          value="sent"
          class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <span>ارسالی‌ها</span>
        </TabsTrigger>
      </TabsList>

      <!-- Incoming Requests (Unified: Team Invites + League Invites) -->
      <TabsContent value="incoming" class="mt-3">
        <div class="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
          <button
            v-for="chip in STATUS_CHIPS"
            :key="chip.label"
            type="button"
            class="shrink-0 rounded-full px-3 py-1 text-[10.5px] font-medium border transition-colors cursor-pointer"
            :class="
              incomingStatus === chip.value
                ? 'bg-primary text-white border-primary'
                : 'bg-card border-border text-muted-foreground hover:text-foreground'
            "
            @click="selectIncomingStatus(chip.value)"
          >
            {{ chip.label }}
          </button>
        </div>

        <template v-if="requestStore.incomingLoading">
          <Card
            v-for="n in 3"
            :key="`req-in-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-3.5 px-1 mb-2.5"
            aria-hidden="true"
          >
            <CardContent class="px-3.5 flex flex-col gap-2.5">
              <div class="flex items-center gap-2.5">
                <Skeleton class="w-12 h-12 rounded-full shrink-0" />
                <div class="flex-1 flex flex-col gap-1.5">
                  <Skeleton class="h-4 w-32 rounded-md" />
                  <Skeleton class="h-3.5 w-40 rounded-md" />
                </div>
                <Skeleton class="h-5 w-20 rounded-full" />
              </div>
              <Skeleton class="h-12 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </template>

        <Card
          v-else-if="requestStore.incomingItems.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-2 py-10 px-4"
          >
            <icon-user-add class="size-8 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[12px]">
              درخواست دریافتی‌ای یافت نشد
            </p>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreIncoming"
          :loading="requestStore.incomingLoadingMore"
          @load-more="loadMoreIncoming"
        >
          <template
            v-for="item in requestStore.incomingItems"
            :key="itemKey(item)"
          >
            <ViewProfileRequestsLeagueRegistrationRequestCard
              v-if="item.itemType === 'LEAGUE_REGISTRATION'"
              :request="item"
              mode="incoming"
              :busy="requestStore.actionLoadingKey === itemKey(item)"
              @accept="handleAcceptLeagueInvite"
              @reject="openRejectDrawer"
            />
            <ViewProfileRequestsRequestCard
              v-else
              :request="item"
              mode="incoming"
              :busy="requestStore.actionLoadingKey === itemKey(item)"
              @accept="handleAccept"
              @reject="openRejectDrawer"
            />
          </template>
        </InfiniteScroll>
      </TabsContent>

      <!-- Sent Requests -->
      <TabsContent value="sent" class="mt-3">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <icon-user-add class="size-3.75" />
            <span>
              {{
                sentFilter.scope === "MINE"
                  ? "درخواست‌های ارسالی من"
                  : managedOrganizations.length > 0
                    ? "درخواست‌های من و سازمان‌ها"
                    : "درخواست‌های ارسالی من"
              }}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            class="relative h-8 px-3 rounded-full text-[11px] cursor-pointer"
            @click="filterDrawerOpen = true"
          >
            <icon-filter class="size-3.5 ml-1" />
            <span>فیلتر</span>
            <span
              v-if="activeFilterCount > 0"
              class="mr-1 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[9px] font-bold inline-flex items-center justify-center"
            >
              {{ activeFilterCount }}
            </span>
          </Button>
        </div>

        <template v-if="requestStore.sentLoading">
          <Card
            v-for="n in 3"
            :key="`req-sent-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-3.5 px-1 mb-2.5"
            aria-hidden="true"
          >
            <CardContent class="px-3.5 flex flex-col gap-2.5">
              <div class="flex items-center gap-2.5">
                <Skeleton class="w-12 h-12 rounded-full shrink-0" />
                <div class="flex-1 flex flex-col gap-1.5">
                  <Skeleton class="h-4 w-32 rounded-md" />
                  <Skeleton class="h-3.5 w-40 rounded-md" />
                </div>
                <Skeleton class="h-5 w-20 rounded-full" />
              </div>
              <Skeleton class="h-12 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </template>

        <Card
          v-else-if="requestStore.sentItems.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-2 py-10 px-4"
          >
            <icon-user-add class="size-8 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[12px]">
              درخواست ارسالی‌ای یافت نشد
            </p>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreSent"
          :loading="requestStore.sentLoadingMore"
          @load-more="loadMoreSent"
        >
          <template
            v-for="item in requestStore.sentItems"
            :key="itemKey(item)"
          >
            <ViewProfileRequestsLeagueRegistrationRequestCard
              v-if="item.itemType === 'LEAGUE_REGISTRATION'"
              :request="item"
              mode="sent"
              :busy="requestStore.actionLoadingKey === itemKey(item)"
              @cancel="openCancelConfirm"
            />
            <ViewProfileRequestsRequestCard
              v-else
              :request="item"
              mode="sent"
              :busy="requestStore.actionLoadingKey === itemKey(item)"
              @cancel="openCancelConfirm"
            />
          </template>
        </InfiniteScroll>
      </TabsContent>
    </Tabs>

    <!-- Reject Reason Drawer (shared for Team Invites & League Invites) -->
    <Drawer v-model:open="rejectDrawerOpen">
      <DrawerContent>
        <div dir="rtl">
          <DrawerHeader>
            <DrawerTitle>
              {{
                rejectTarget?.itemType === "LEAGUE_REGISTRATION"
                  ? "رد دعوت شرکت در لیگ"
                  : "رد درخواست عضویت"
              }}
            </DrawerTitle>
            <DrawerDescription>
              <template v-if="rejectTarget?.itemType === 'LEAGUE_REGISTRATION'">
                آیا از رد دعوت تیم «{{ rejectTarget?.team?.name }}» برای دوره «{{
                  rejectTarget?.edition?.series?.name ?? "لیگ"
                }}» مطمئن هستید؟
              </template>
              <template v-else>
                آیا از رد دعوت تیم «{{ rejectTarget?.team?.name }}» مطمئن هستید؟
              </template>
            </DrawerDescription>
          </DrawerHeader>

          <div class="px-4 pb-2 flex flex-col gap-1.5">
            <CustomLabel label="توضیح (اختیاری)" />
            <Textarea
              v-model="rejectNote"
              placeholder="در صورت تمایل دلیل رد درخواست را بنویسید..."
              class="custom-input-focus text-[12px]"
              :maxlength="500"
            />
          </div>

          <DrawerFooter>
            <Button
              type="button"
              class="bg-destructive text-white hover:bg-destructive/90"
              :disabled="
                !rejectTarget ||
                requestStore.actionLoadingKey === itemKey(rejectTarget)
              "
              @click="confirmReject"
            >
              <Spinner
                v-if="
                  rejectTarget &&
                  requestStore.actionLoadingKey === itemKey(rejectTarget)
                "
              />
              <span v-else>تأیید و رد درخواست</span>
            </Button>
            <DrawerClose as-child>
              <Button type="button" variant="outline">انصراف</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>

    <!-- Cancel Confirmation AlertDialog -->
    <AlertDialog v-model:open="cancelDialogOpen">
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {{
              cancelTarget?.itemType === "LEAGUE_REGISTRATION"
                ? "لغو درخواست ثبت‌نام در لیگ"
                : "لغو درخواست عضویت"
            }}
          </AlertDialogTitle>
          <AlertDialogDescription>
            <template v-if="cancelTarget?.itemType === 'LEAGUE_REGISTRATION'">
              آیا از لغو درخواست ثبت‌نام تیم «{{ cancelTarget?.team?.name }}» در
              دوره «{{ cancelTarget?.edition?.series?.name ?? "لیگ" }}» مطمئن
              هستید؟
            </template>
            <template v-else>
              آیا از لغو دعوت ارسال‌شده برای «{{
                cancelTarget?.targetUser?.fullName
              }}» در تیم «{{ cancelTarget?.team?.name }}» مطمئن هستید؟
            </template>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
            :disabled="
              !cancelTarget ||
              requestStore.actionLoadingKey === itemKey(cancelTarget)
            "
            @click="confirmCancel"
          >
            <Spinner
              v-if="
                cancelTarget &&
                requestStore.actionLoadingKey === itemKey(cancelTarget)
              "
            />
            <span v-else>بله، لغو شود</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- Sent Filter Drawer -->
    <ViewProfileRequestsFilterDrawer
      v-model:open="filterDrawerOpen"
      v-model="sentFilter"
      mode="profile"
      :managed-organizations="managedOrganizations"
      :teams="orgTeams"
      :seasons="seasonOptions"
      @organization-change="loadOrgTeams"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { useApi } from "~/composables/useApi";
import { useBaseStore } from "~/store/base";
import { useRequestStore } from "~/store/request";
import type {
  LeagueRegistrationRequestItem,
  MembershipRequestItem,
  MembershipRequestStatus,
  RequestFeedItem,
  SentRequestItem,
  SentRequestType,
} from "~/store/request/state";
import type { RequestFilterValue } from "./requests/FilterDrawer.vue";

const route = useRoute();
const requestStore = useRequestStore();
const baseStore = useBaseStore();
const { seasons } = storeToRefs(baseStore);

const itemKey = (item: RequestFeedItem) =>
  `${item.itemType ?? "TEAM_INVITE"}-${item.id}`;

const resolveInitialType = (): SentRequestType => {
  const t = route.query.type;
  if (t === "TEAM_INVITE" || t === "LEAGUE_REGISTRATION") return t;
  return "ALL";
};

const activeSubTab = ref<"incoming" | "sent">(
  route.query.tab === "sent" ? "sent" : "incoming",
);
const incomingStatus = ref<MembershipRequestStatus | null>(null);

const STATUS_CHIPS: { label: string; value: MembershipRequestStatus | null }[] = [
  { label: "همه", value: null },
  { label: "در انتظار", value: "PENDING" },
  { label: "پذیرفته‌شده", value: "ACCEPTED" },
  { label: "ردشده", value: "REJECTED" },
  { label: "لغوشده", value: "CANCELED" },
  { label: "منقضی‌شده", value: "EXPIRED" },
];

const hasMoreIncoming = computed(
  () => requestStore.incomingItems.length < requestStore.incomingTotal,
);
const hasMoreSent = computed(
  () => requestStore.sentItems.length < requestStore.sentTotal,
);

const selectIncomingStatus = (status: MembershipRequestStatus | null) => {
  incomingStatus.value = status;
  requestStore.fetchIncoming({
    page: 1,
    ...(status ? { status } : {}),
  });
};

const loadMoreIncoming = () => {
  if (requestStore.incomingLoadingMore || requestStore.incomingLoading) return;
  requestStore.fetchIncoming({
    page: requestStore.incomingPage + 1,
    append: true,
    ...(incomingStatus.value ? { status: incomingStatus.value } : {}),
  });
};

// ─── Sent filters & reference lists ──────────────────────────────────────

const filterDrawerOpen = ref(false);
const sentFilter = ref<RequestFilterValue>({
  type: resolveInitialType(),
  scope: "ALL",
  organizationId: null,
  teamId: null,
  seasonId: null,
  role: null,
  status: null,
  fromDate: "",
  toDate: "",
});

const managedOrganizations = ref<{ id: number; name: string }[]>([]);
const orgTeams = ref<{ id: number; name: string; organizationId?: number }[]>([]);
const seasonOptions = computed(() =>
  (seasons.value ?? []).map((s: any) => ({ id: s.id, name: s.name })),
);

const activeFilterCount = computed(() => {
  let count = 0;
  if (sentFilter.value.type !== "ALL") count += 1;
  if (sentFilter.value.scope === "MINE") count += 1;
  if (sentFilter.value.organizationId !== null) count += 1;
  if (sentFilter.value.teamId !== null) count += 1;
  if (sentFilter.value.seasonId !== null) count += 1;
  if (sentFilter.value.role !== null) count += 1;
  if (sentFilter.value.status !== null) count += 1;
  if (sentFilter.value.fromDate) count += 1;
  if (sentFilter.value.toDate) count += 1;
  return count;
});

const loadSent = (page = 1, append = false) => {
  return requestStore.fetchSent({
    page,
    append,
    target: "profile",
    type: sentFilter.value.type,
    scope: sentFilter.value.scope,
    ...(sentFilter.value.organizationId
      ? { organizationId: sentFilter.value.organizationId }
      : {}),
    ...(sentFilter.value.teamId ? { teamId: sentFilter.value.teamId } : {}),
    ...(sentFilter.value.seasonId
      ? { seasonId: sentFilter.value.seasonId }
      : {}),
    ...(sentFilter.value.role ? { role: sentFilter.value.role } : {}),
    ...(sentFilter.value.status ? { status: sentFilter.value.status } : {}),
    ...(sentFilter.value.fromDate ? { fromDate: sentFilter.value.fromDate } : {}),
    ...(sentFilter.value.toDate ? { toDate: sentFilter.value.toDate } : {}),
  });
};

const loadMoreSent = () => {
  if (requestStore.sentLoadingMore || requestStore.sentLoading) return;
  loadSent(requestStore.sentPage + 1, true);
};

const loadManagedOrganizations = async () => {
  try {
    const axios = useApi();
    const res = await axios.get("/organizations", {
      params: { page: 1, pageSize: 100 },
    });
    const list = res.data.data?.items ?? [];
    managedOrganizations.value = list
      .filter((o: any) => o.isManager || o.can?.edit)
      .map((o: any) => ({ id: Number(o.id), name: o.name }));
  } catch {
    managedOrganizations.value = [];
  }
};

const loadOrgTeams = async (organizationId: number | null) => {
  if (!organizationId) {
    orgTeams.value = [];
    return;
  }
  try {
    const axios = useApi();
    const res = await axios.get("/teams", {
      params: { organizationId, page: 1, pageSize: 100 },
    });
    const list = res.data.data?.items ?? [];
    orgTeams.value = list.map((t: any) => ({
      id: Number(t.id),
      name: t.name,
      organizationId: Number(t.organizationId ?? organizationId),
    }));
  } catch {
    orgTeams.value = [];
  }
};

watch(
  sentFilter,
  () => {
    if (activeSubTab.value === "sent") {
      loadSent(1, false);
    }
  },
  { deep: true },
);

watch(activeSubTab, (tab) => {
  if (tab === "incoming") {
    requestStore.fetchIncoming({
      page: 1,
      ...(incomingStatus.value ? { status: incomingStatus.value } : {}),
    });
  } else {
    loadSent(1, false);
  }
});

watch(
  () => requestStore.realtimeTick,
  () => {
    if (activeSubTab.value === "incoming") {
      requestStore.fetchIncoming({
        page: 1,
        ...(incomingStatus.value ? { status: incomingStatus.value } : {}),
      });
    } else {
      loadSent(1, false);
    }
  },
);

// ─── Actions ──────────────────────────────────────────────────────────────

const handleAccept = async (req: MembershipRequestItem) => {
  await requestStore.acceptRequest(req.id);
};

const handleAcceptLeagueInvite = async (req: LeagueRegistrationRequestItem) => {
  await requestStore.acceptLeagueInvite(req.id);
};

const rejectDrawerOpen = ref(false);
const rejectTarget = ref<RequestFeedItem | null>(null);
const rejectNote = ref("");

const openRejectDrawer = (req: RequestFeedItem) => {
  rejectTarget.value = req;
  rejectNote.value = "";
  rejectDrawerOpen.value = true;
};

const confirmReject = async () => {
  if (!rejectTarget.value) return;
  const updated =
    rejectTarget.value.itemType === "LEAGUE_REGISTRATION"
      ? await requestStore.rejectLeagueInvite(
          rejectTarget.value.id,
          rejectNote.value,
        )
      : await requestStore.rejectRequest(
          rejectTarget.value.id,
          rejectNote.value,
        );
  if (updated) {
    rejectDrawerOpen.value = false;
    rejectTarget.value = null;
    rejectNote.value = "";
  }
};

const cancelDialogOpen = ref(false);
const cancelTarget = ref<SentRequestItem | null>(null);

const openCancelConfirm = (req: SentRequestItem) => {
  cancelTarget.value = req;
  cancelDialogOpen.value = true;
};

const confirmCancel = async () => {
  if (!cancelTarget.value) return;
  const updated =
    cancelTarget.value.itemType === "LEAGUE_REGISTRATION"
      ? await requestStore.cancelLeagueRegistrationRequest(cancelTarget.value.id)
      : await requestStore.cancelRequest(cancelTarget.value.id);
  if (updated) {
    cancelDialogOpen.value = false;
    cancelTarget.value = null;
  }
};

onMounted(() => {
  if (activeSubTab.value === "sent") {
    loadSent(1, false);
  } else {
    requestStore.fetchIncoming({ page: 1 });
  }
  loadManagedOrganizations();
  if (!seasons.value?.length) {
    baseStore.getSeasons();
  }
});
</script>
