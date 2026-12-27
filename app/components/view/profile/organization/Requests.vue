<template>
  <div class="mt-3">
    <Tabs v-model="activeSubTab" dir="rtl" class="w-full">
      <TabsList
        class="w-full h-10 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="incoming"
          class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <span>دعوت‌های لیگ</span>
          <span
            v-if="requestStore.orgIncomingPendingCount > 0"
            class="min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold inline-flex items-center justify-center leading-none"
          >
            {{ requestStore.orgIncomingPendingCount }}
          </span>
        </TabsTrigger>
        <TabsTrigger
          value="sent"
          class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <span>درخواست‌های ارسالی</span>
        </TabsTrigger>
      </TabsList>

      <!-- Incoming League Invites for this Organization -->
      <TabsContent value="incoming" class="mt-3">
        <div class="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
          <button
            v-for="chip in INCOMING_STATUS_CHIPS"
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

        <template v-if="requestStore.orgIncomingLoading">
          <Card
            v-for="n in 3"
            :key="`org-in-skel-${n}`"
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
          v-else-if="requestStore.orgIncomingItems.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-2 py-10 px-4"
          >
            <icon-cup class="size-8 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[12px]">
              دعوت‌نامه لیگی برای تیم‌های این باشگاه ثبت نشده است
            </p>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMoreIncoming"
          :loading="requestStore.orgIncomingLoadingMore"
          @load-more="loadMoreIncoming"
        >
          <ViewProfileRequestsLeagueRegistrationRequestCard
            v-for="item in requestStore.orgIncomingItems"
            :key="`org-invite-${item.id}`"
            :request="item"
            mode="incoming"
            :busy="
              requestStore.actionLoadingKey ===
              `LEAGUE_REGISTRATION-${item.id}`
            "
            @accept="handleAcceptInvite"
            @reject="openRejectDrawer"
          />
        </InfiniteScroll>
      </TabsContent>

      <!-- Sent Requests for this Organization -->
      <TabsContent value="sent" class="mt-3">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <icon-user-add class="size-3.75" />
            <span>درخواست‌های ارسال‌شده در این سازمان</span>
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

        <template v-if="requestStore.orgSentLoading">
          <Card
            v-for="n in 3"
            :key="`org-req-skel-${n}`"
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
          v-else-if="requestStore.orgSentItems.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-2 py-10 px-4"
          >
            <icon-user-add class="size-8 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[12px]">
              درخواستی برای این سازمان ثبت نشده است
            </p>
          </CardContent>
        </Card>

        <InfiniteScroll
          v-else
          :has-more="hasMore"
          :loading="requestStore.orgSentLoadingMore"
          @load-more="loadMore"
        >
          <template
            v-for="item in requestStore.orgSentItems"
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

    <!-- Reject Invite Drawer -->
    <Drawer v-model:open="rejectDrawerOpen">
      <DrawerContent>
        <div dir="rtl">
          <DrawerHeader>
            <DrawerTitle>رد دعوت شرکت در لیگ</DrawerTitle>
            <DrawerDescription>
              آیا از رد دعوت تیم «{{ rejectTarget?.team?.name }}» برای دوره «{{
                rejectTarget?.edition?.series?.name ?? "لیگ"
              }}» مطمئن هستید؟
            </DrawerDescription>
          </DrawerHeader>

          <div class="px-4 pb-2 flex flex-col gap-1.5">
            <CustomLabel label="توضیح (اختیاری)" />
            <Textarea
              v-model="rejectNote"
              placeholder="در صورت تمایل دلیل رد دعوت را بنویسید..."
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
                requestStore.actionLoadingKey ===
                  `LEAGUE_REGISTRATION-${rejectTarget.id}`
              "
              @click="confirmReject"
            >
              <Spinner
                v-if="
                  rejectTarget &&
                  requestStore.actionLoadingKey ===
                    `LEAGUE_REGISTRATION-${rejectTarget.id}`
                "
              />
              <span v-else>تأیید و رد دعوت</span>
            </Button>
            <DrawerClose as-child>
              <Button type="button" variant="outline">انصراف</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>

    <!-- Cancel Sent Request AlertDialog -->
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

    <ViewProfileRequestsFilterDrawer
      v-model:open="filterDrawerOpen"
      v-model="filter"
      mode="organization"
      :teams="orgTeams"
      :seasons="seasonOptions"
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
  LeagueRegistrationRequestStatus,
  SentRequestItem,
} from "~/store/request/state";
import type { RequestFilterValue } from "../requests/FilterDrawer.vue";

const props = defineProps<{
  organizationId: number;
}>();

const requestStore = useRequestStore();
const baseStore = useBaseStore();
const { seasons } = storeToRefs(baseStore);

const itemKey = (item: SentRequestItem) =>
  `${item.itemType ?? "TEAM_INVITE"}-${item.id}`;

const activeSubTab = ref<"incoming" | "sent">("incoming");
const incomingStatus = ref<LeagueRegistrationRequestStatus | null>(null);

const INCOMING_STATUS_CHIPS: {
  label: string;
  value: LeagueRegistrationRequestStatus | null;
}[] = [
  { label: "همه", value: null },
  { label: "در انتظار", value: "PENDING" },
  { label: "پذیرفته‌شده", value: "APPROVED" },
  { label: "ردشده", value: "REJECTED" },
  { label: "لغوشده", value: "CANCELED" },
  { label: "منقضی‌شده", value: "EXPIRED" },
];

const hasMoreIncoming = computed(
  () => requestStore.orgIncomingItems.length < requestStore.orgIncomingTotal,
);

const loadIncoming = (page = 1, append = false) => {
  if (!props.organizationId) return;
  return requestStore.fetchIncoming({
    target: "organization",
    type: "LEAGUE_REGISTRATION",
    organizationId: props.organizationId,
    page,
    append,
    ...(incomingStatus.value ? { status: incomingStatus.value } : {}),
  });
};

const selectIncomingStatus = (status: LeagueRegistrationRequestStatus | null) => {
  incomingStatus.value = status;
  loadIncoming(1, false);
};

const loadMoreIncoming = () => {
  if (requestStore.orgIncomingLoadingMore || requestStore.orgIncomingLoading) {
    return;
  }
  loadIncoming(requestStore.orgIncomingPage + 1, true);
};

const handleAcceptInvite = async (req: LeagueRegistrationRequestItem) => {
  await requestStore.acceptLeagueInvite(req.id);
};

const rejectDrawerOpen = ref(false);
const rejectTarget = ref<LeagueRegistrationRequestItem | null>(null);
const rejectNote = ref("");

const openRejectDrawer = (req: LeagueRegistrationRequestItem) => {
  rejectTarget.value = req;
  rejectNote.value = "";
  rejectDrawerOpen.value = true;
};

const confirmReject = async () => {
  if (!rejectTarget.value) return;
  const updated = await requestStore.rejectLeagueInvite(
    rejectTarget.value.id,
    rejectNote.value,
  );
  if (updated) {
    rejectDrawerOpen.value = false;
    rejectTarget.value = null;
    rejectNote.value = "";
  }
};

// ─── Sent tab state ──────────────────────────────────────────────────────

const filterDrawerOpen = ref(false);
const filter = ref<RequestFilterValue>({
  type: "ALL",
  scope: "ALL",
  organizationId: null,
  teamId: null,
  seasonId: null,
  role: null,
  status: null,
  fromDate: "",
  toDate: "",
});

const orgTeams = ref<{ id: number; name: string; organizationId?: number }[]>([]);
const seasonOptions = computed(() =>
  (seasons.value ?? []).map((s: any) => ({ id: s.id, name: s.name })),
);

const hasMore = computed(
  () => requestStore.orgSentItems.length < requestStore.orgSentTotal,
);

const activeFilterCount = computed(() => {
  let count = 0;
  if (filter.value.type !== "ALL") count += 1;
  if (filter.value.teamId !== null) count += 1;
  if (filter.value.seasonId !== null) count += 1;
  if (filter.value.role !== null) count += 1;
  if (filter.value.status !== null) count += 1;
  if (filter.value.fromDate) count += 1;
  if (filter.value.toDate) count += 1;
  return count;
});

const loadRequests = (page = 1, append = false) => {
  return requestStore.fetchSent({
    page,
    append,
    target: "organization",
    type: filter.value.type,
    scope: "ALL",
    organizationId: props.organizationId,
    ...(filter.value.teamId ? { teamId: filter.value.teamId } : {}),
    ...(filter.value.seasonId ? { seasonId: filter.value.seasonId } : {}),
    ...(filter.value.role ? { role: filter.value.role } : {}),
    ...(filter.value.status ? { status: filter.value.status } : {}),
    ...(filter.value.fromDate ? { fromDate: filter.value.fromDate } : {}),
    ...(filter.value.toDate ? { toDate: filter.value.toDate } : {}),
  });
};

const loadMore = () => {
  if (requestStore.orgSentLoadingMore || requestStore.orgSentLoading) return;
  loadRequests(requestStore.orgSentPage + 1, true);
};

const loadOrgTeams = async () => {
  if (!props.organizationId) return;
  try {
    const axios = useApi();
    const res = await axios.get("/teams", {
      params: { organizationId: props.organizationId, page: 1, pageSize: 100 },
    });
    const list = res.data.data?.items ?? [];
    orgTeams.value = list.map((t: any) => ({
      id: Number(t.id),
      name: t.name,
      organizationId: props.organizationId,
    }));
  } catch {
    orgTeams.value = [];
  }
};

watch(
  filter,
  () => {
    if (activeSubTab.value === "sent") {
      loadRequests(1, false);
    }
  },
  { deep: true },
);

watch(activeSubTab, (tab) => {
  if (tab === "incoming") {
    loadIncoming(1, false);
  } else {
    loadRequests(1, false);
  }
});

watch(
  () => props.organizationId,
  () => {
    filter.value.teamId = null;
    loadOrgTeams();
    loadIncoming(1, false);
    loadRequests(1, false);
  },
);

watch(
  () => requestStore.realtimeTick,
  () => {
    loadIncoming(1, false);
    if (activeSubTab.value === "sent") {
      loadRequests(1, false);
    }
  },
);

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
  loadOrgTeams();
  loadIncoming(1, false);
  loadRequests(1, false);
  if (!seasons.value?.length) {
    baseStore.getSeasons();
  }
});
</script>
