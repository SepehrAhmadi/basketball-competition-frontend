<template>
  <div class="mt-3">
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
        :key="`${item.itemType ?? 'TEAM_INVITE'}-${item.id}`"
      >
        <ViewProfileRequestsLeagueRegistrationRequestCard
          v-if="item.itemType === 'LEAGUE_REGISTRATION'"
          :request="item"
          :busy="requestStore.actionLoadingId === item.id"
          @cancel="openCancelConfirm"
        />
        <ViewProfileRequestsRequestCard
          v-else
          :request="item"
          mode="sent"
          :busy="requestStore.actionLoadingId === item.id"
          @cancel="openCancelConfirm"
        />
      </template>
    </InfiniteScroll>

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
              !cancelTarget || requestStore.actionLoadingId === cancelTarget.id
            "
            @click="confirmCancel"
          >
            <Spinner
              v-if="
                cancelTarget && requestStore.actionLoadingId === cancelTarget.id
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
import type { SentRequestItem } from "~/store/request/state";
import type { RequestFilterValue } from "../requests/FilterDrawer.vue";

const props = defineProps<{
  organizationId: number;
}>();

const requestStore = useRequestStore();
const baseStore = useBaseStore();
const { seasons } = storeToRefs(baseStore);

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
    loadRequests(1, false);
  },
  { deep: true },
);

watch(
  () => props.organizationId,
  () => {
    filter.value.teamId = null;
    loadOrgTeams();
    loadRequests(1, false);
  },
);

watch(
  () => requestStore.realtimeTick,
  () => {
    loadRequests(1, false);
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
  loadRequests(1, false);
  if (!seasons.value?.length) {
    baseStore.getSeasons();
  }
});
</script>
