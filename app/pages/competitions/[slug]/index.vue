<template>
  <div class="mt-2 px-3 lg:px-0">
    <!-- Season chips bar -->
    <div v-if="seriesDetailLoading" class="flex items-center gap-2 mb-3 lg:mb-5 overflow-x-auto pb-1" aria-hidden="true">
      <Skeleton
        v-for="n in 4"
        :key="`season-chip-skeleton-${n}`"
        class="h-8 w-20 rounded-full shrink-0"
      />
    </div>

    <div
      v-else-if="seasonEntries.length > 0"
      class="flex items-center gap-2 mb-3 lg:mb-5 overflow-x-auto pb-1 no-scrollbar"
    >
      <button
        v-for="entry in seasonEntries"
        :key="entry.season.id"
        type="button"
        :disabled="!entry.edition"
        :aria-disabled="!entry.edition"
        :aria-pressed="isSeasonSelected(entry)"
        :aria-label="
          entry.edition
            ? `فصل ${entry.season.name}`
            : `فصل ${entry.season.name} (برگزار نشده)`
        "
        :class="
          cn(
            'shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition-colors whitespace-nowrap',
            !entry.edition
              ? 'bg-gray-100 text-gray-400 dark:bg-gray-800/60 dark:text-gray-500 opacity-60 cursor-not-allowed'
              : isSeasonSelected(entry)
                ? 'bg-primary text-white font-semibold shadow-xs'
                : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800',
          )
        "
        @click="selectSeason(entry)"
      >
        {{ entry.season.name }}
      </button>
    </div>

    <!-- Main loading state -->
    <Card
      v-if="isInitialLoading"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      aria-hidden="true"
    >
      <CardContent class="tw-py-2 flex flex-col gap-3">
        <div class="flex justify-between items-start gap-2">
          <div class="flex justify-start items-center gap-3">
            <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
            <div class="flex flex-col gap-1">
              <Skeleton class="h-5.75 w-36 rounded-md" />
              <Skeleton class="h-5 w-24 rounded-md" />
            </div>
          </div>
          <Skeleton class="h-5 w-16 rounded-full" />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton
            v-for="n in 8"
            :key="n"
            class="w-full h-10 rounded-lg"
          />
        </div>
      </CardContent>
    </Card>

    <!-- Series not found -->
    <Card
      v-else-if="!seriesDetail"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px]">
          لیگ یافت نشد
        </div>
      </CardContent>
    </Card>

    <!-- Series exists but has never had a visible edition -->
    <Card
      v-else-if="selectedEditionId === null"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
    >
      <CardContent class="flex flex-col gap-4">
        <div class="flex justify-between items-start gap-2">
          <div class="flex justify-start items-center gap-3 min-w-0">
            <div
              class="shrink-0 w-20 h-20 rounded-full bg-primary flex justify-center items-center overflow-hidden border border-gray-200 dark:border-gray-700"
            >
              <img
                v-if="seriesDetail?.logoUrl"
                :src="seriesDetail.logoUrl"
                :alt="seriesDetail?.name ?? 'لوگوی لیگ'"
                class="w-full h-full object-cover"
              />
              <icon-cup v-else class="size-9 text-white" />
            </div>
            <div class="flex flex-col gap-1 min-w-0">
              <div class="text-[12px] font-semibold truncate">
                {{ seriesDetail?.name ?? "—" }}
              </div>
              <div class="text-[10px] text-gray-600 dark:text-gray-300">
                {{ seriesDetail?.ageCategory?.name ?? "—" }}
              </div>
            </div>
          </div>
          <span
            :class="
              cn(
                'w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5',
                getLeagueStatusClass('NOT_HELD'),
              )
            "
          >
            {{ getLeagueStatusLabel("NOT_HELD") }}
          </span>
        </div>

        <div
          class="flex flex-col justify-center items-center gap-2 py-4 border-t border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-300 text-[11px]"
        >
          هنوز دوره‌ای برای این لیگ برگزار نشده است.
        </div>
      </CardContent>
    </Card>

    <!-- Edition detail card -->
    <div
      v-else
      class="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start"
    >
      <!-- Right Column: Sticky Edition Info Card + Registration Requests (hidden on desktop when Bracket tab is active) -->
      <div
        :class="
          cn(
            'min-w-0',
            activeTab === 'bracket'
              ? 'lg:hidden'
              : 'lg:col-span-4 lg:sticky lg:top-24',
          )
        "
      >
        <Card
          v-if="leagueDetailLoading && !leagueDetail"
          class="w-full shadow-xs! rounded-4xl py-5 gap-4"
          aria-hidden="true"
        >
        <CardContent class="tw-py-2 flex flex-col gap-3">
          <div class="flex justify-between items-start gap-2">
            <div class="flex justify-start items-center gap-3">
              <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
              <div class="flex flex-col gap-1">
                <Skeleton class="h-5.75 w-36 rounded-md" />
                <Skeleton class="h-5 w-24 rounded-md" />
              </div>
            </div>
            <Skeleton class="h-5 w-16 rounded-full" />
          </div>
          <div class="flex flex-col gap-2">
            <Skeleton
              v-for="n in 8"
              :key="`edition-skeleton-${n}`"
              class="w-full h-10 rounded-lg"
            />
          </div>
        </CardContent>
      </Card>

      <Card v-else-if="leagueDetail" class="w-full shadow-xs! rounded-4xl py-5 gap-4">
        <CardContent class="px-0 tw-py-2 flex flex-col gap-3">
          <div class="flex justify-between items-start gap-2 px-6">
            <div class="flex justify-start items-center gap-3 min-w-0">
              <div
                class="shrink-0 w-20 h-20 rounded-full bg-primary flex justify-center items-center overflow-hidden border border-gray-200 dark:border-gray-700"
              >
                <img
                  v-if="leagueDetail?.series?.logoUrl || seriesDetail?.logoUrl"
                  :src="leagueDetail?.series?.logoUrl || seriesDetail?.logoUrl"
                  :alt="leagueDetail?.series?.name ?? seriesDetail?.name ?? 'لوگوی لیگ'"
                  class="w-full h-full object-cover"
                />
                <icon-cup v-else class="size-9 text-white" />
              </div>
              <div class="flex flex-col gap-1 min-w-0">
                <div class="text-[12px] font-semibold truncate">
                  {{ leagueDetail?.series?.name ?? seriesDetail?.name ?? "—" }}
                </div>
                <div
                  class="flex justify-start items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300"
                >
                  <span>{{ leagueDetail?.season?.name ?? "—" }}</span>
                  <span>|</span>
                  <span>{{ leagueDetail?.ageCategory?.name ?? "—" }}</span>
                </div>
                <span
                  v-if="leagueDetail?.isFull"
                  class="mt-0.5 w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                >
                  تکمیل ظرفیت
                </span>
                <span
                  v-else-if="leagueDetail?.registrationMode === 'APPROVAL_REQUIRED'"
                  class="mt-0.5 w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                >
                  ثبت‌نام نیازمند تایید ادمین
                </span>
              </div>
            </div>
            <span
              :class="
                cn(
                  'w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5',
                  getLeagueStatusClass(leagueDetail?.status),
                )
              "
            >
              {{ getLeagueStatusLabel(leagueDetail?.status) }}
            </span>
          </div>

          <div
            v-if="leagueDetail?.description"
            class="px-6 text-[11px] text-gray-600 dark:text-gray-300 text-justify"
          >
            {{ leagueDetail.description }}
          </div>

          <div class="flex flex-col divide-y divide-gray-200 dark:divide-gray-700">
            <div
              v-for="item in infoItems"
              :key="item.label"
              class="flex justify-start items-center gap-1.5 py-2.75 text-[10px] px-6"
            >
              <component
                :is="item.icon"
                class="size-4.5 shrink-0 text-gray-500 dark:text-gray-300"
              />
              <span class="text-gray-600 dark:text-gray-300">
                {{ item.label }} :
              </span>
              <span class="font-semibold">
                {{ item.value }}
              </span>
            </div>
          </div>

          <div v-if="leagueDetail?.can?.registerTeam" class="px-6 pt-1">
            <Button
              class="w-full px-4 text-[11px] dark:text-gray-300"
              size="sm"
              :aria-label="
                leagueDetail?.registrationMode === 'APPROVAL_REQUIRED'
                  ? 'ارسال درخواست ثبت‌نام'
                  : 'ثبت تیم در لیگ'
              "
              @click="registerOpen = true"
            >
              <icon-plus class="size-5" />
              {{
                leagueDetail?.registrationMode === "APPROVAL_REQUIRED"
                  ? "ارسال درخواست ثبت‌نام"
                  : "ثبت تیم در لیگ"
              }}
            </Button>
          </div>
          <div
            v-else-if="leagueDetail?.registerLock"
            class="px-6 pt-1"
          >
            <div
              class="rounded-2xl border border-amber-300/70 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/30 px-3 py-2 text-[10.5px] text-amber-800 dark:text-amber-200"
            >
              {{ leagueDetail.registerLock.message }}
            </div>
          </div>

        </CardContent>
      </Card>

      <div
        v-if="myEditionRequests.length > 0"
        class="mt-4 flex flex-col gap-2.5"
      >
        <button
          type="button"
          :aria-expanded="requestsSectionOpen"
          class="w-full px-1 flex items-center justify-between gap-2 text-gray-600 dark:text-gray-200 cursor-pointer"
          @click="requestsSectionOpen = !requestsSectionOpen"
        >
          <div class="flex items-center gap-2 min-w-0">
            <icon-document class="size-3.75 shrink-0" />
            <span class="text-[11px] font-medium truncate">
              درخواست‌های ثبت‌نام
            </span>
          </div>
          <icon-arrow-down
            class="size-4 shrink-0 text-gray-500 dark:text-gray-300 transition-transform duration-200"
            :class="requestsSectionOpen ? 'rotate-180' : ''"
          />
        </button>

        <Transition name="requests-collapse">
          <div v-show="requestsSectionOpen" class="requests-collapse-wrap">
            <div class="overflow-hidden flex flex-col gap-2.5">
              <Card
                v-for="req in myEditionRequests"
                :key="req.id"
                class="w-full shadow-xs! rounded-4xl py-3.5 px-1"
              >
            <CardContent class="px-4 py-1 flex items-center justify-between gap-4 text-[10.5px]">
              <div class="min-w-0 flex-1 flex flex-col gap-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-semibold text-[11.5px] truncate">
                    {{ req.team?.name }}
                  </span>
                  <span
                    class="rounded-full px-2 py-0.5 text-[8.5px] font-semibold shrink-0"
                    :class="reqStatusClass(req.status)"
                  >
                    {{ reqStatusLabel(req.status) }}
                  </span>
                </div>
                <div
                  v-if="req.note"
                  class="text-[10px] leading-relaxed text-gray-600 dark:text-gray-300 wrap-break-word"
                >
                  یادداشت: {{ req.note }}
                </div>
                <div
                  v-if="req.status === 'REJECTED' && req.responseNote"
                  class="text-[10px] leading-relaxed text-red-700 dark:text-red-300 wrap-break-word"
                >
                  دلیل رد: {{ req.responseNote }}
                </div>
              </div>

              <div
                v-if="req.can?.cancel"
                class="shrink-0 self-center"
              >
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  class="h-7 text-[10px] rounded-xl border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 cursor-pointer"
                  :disabled="handlerStore.loadingBtn"
                  @click="openCancelDialog(req)"
                >
                  لغو درخواست
                </Button>
              </div>
              </CardContent>
              </Card>
            </div>
          </div>
        </Transition>
      </div>
      </div>

      <!-- Left Column: Tabs (2-col groups & games; full-width on bracket tab) -->
      <div
        :class="
          cn(
            'min-w-0',
            activeTab === 'bracket' ? 'lg:col-span-12' : 'lg:col-span-8',
          )
        "
      >
        <Tabs
          v-model="activeTab"
          dir="rtl"
          class="mt-4 lg:mt-0 w-full"
        >
          <TabsList
            class="w-full lg:max-w-md h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
          >
            <TabsTrigger
              v-if="showGroupsTab"
              value="groups"
              class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
            >
              <icon-users class="size-4" />
              گروه‌ها
            </TabsTrigger>
            <TabsTrigger
              value="games"
              class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
            >
              <icon-date class="size-4" />
              مسابقات
            </TabsTrigger>
            <TabsTrigger
              value="bracket"
              class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
            >
              <icon-cup class="size-4" />
              براکت
            </TabsTrigger>
          </TabsList>

          <TabsContent v-if="showGroupsTab" value="groups" class="mt-3">
            <ViewCompetitionLeagueGroupList :league-id="selectedEditionId" />
          </TabsContent>

          <TabsContent value="games" class="mt-3">
            <ViewCompetitionLeagueGameList :league-id="selectedEditionId" />
          </TabsContent>

          <TabsContent value="bracket" class="mt-3">
            <ViewCompetitionLeagueBracketView :league-id="selectedEditionId" />
          </TabsContent>
        </Tabs>
      </div>
    </div>

    <ViewLeagueRegisterTeamDrawer
      v-model:open="registerOpen"
      :edition-id="selectedEditionId"
      :registration-mode="leagueDetail?.registrationMode"
      @registered="onTeamRegistered"
    />

    <AlertDialog v-model:open="cancelDialogOpen">
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>لغو درخواست ثبت‌نام</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از لغو درخواست ثبت‌نام تیم «{{ cancelRequestTarget?.team?.name }}» در
            این دوره مطمئن هستید؟
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel :disabled="handlerStore.loadingBtn">انصراف</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
            :disabled="!cancelRequestTarget || handlerStore.loadingBtn"
            @click.prevent="confirmCancelEditionRequest"
          >
            <Spinner v-if="handlerStore.loadingBtn" />
            <span v-else>بله، لغو شود</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeagueStore } from "~/store/league";
import { useCompetitionStore } from "~/store/competition";
import { useHandlerStore } from "~/store/handler";
import IconDateNumber from "~/components/icon/date-number.vue";
import IconDatePlus from "~/components/icon/date-plus.vue";
import IconDate from "~/components/icon/date.vue";
import IconDocument from "~/components/icon/document.vue";
import IconCheckCircle from "~/components/icon/checkCircle.vue";
import IconCloseCircle from "~/components/icon/closeCircle.vue";
import IconRefresh from "~/components/icon/refresh.vue";

const route = useRoute();
const router = useRouter();
const seriesId = computed(() => String(route.params.slug));

const leagueStore = useLeagueStore();
const competitionStore = useCompetitionStore();
const handlerStore = useHandlerStore();
const token = useCookie("token");
const {
  seriesDetail,
  seriesDetailLoading,
  leagueDetail,
  leagueDetailLoading,
  myEditionRequests,
} = storeToRefs(leagueStore);

const {
  getLeagueStatusLabel,
  getLeagueStatusClass,
  getLeagueFormatLabel,
  getGroupRoundTypeLabel,
} = useLeagueFormatters();

const selectedEditionId = ref<number | null>(null);
const registerOpen = ref(false);

type CompetitionTab = "groups" | "games" | "bracket";

const resolveInitialTab = (): CompetitionTab => {
  const raw = route.query.tab;
  if (raw === "groups" || raw === "games" || raw === "bracket") return raw;
  return "groups";
};

const activeTab = ref<CompetitionTab>(resolveInitialTab());

const showGroupsTab = computed(
  () => leagueDetail.value?.format !== "KNOCKOUT_ONLY",
);

watch(showGroupsTab, (canShow) => {
  if (!canShow && activeTab.value === "groups") {
    activeTab.value = "games";
  }
});

watch(activeTab, (tab) => {
  if (route.query.tab === tab) return;
  router.replace({
    query: { ...route.query, tab },
  });
});

const seasonEntries = computed<any[]>(() => seriesDetail.value?.seasons ?? []);

const isInitialLoading = computed(
  () => seriesDetailLoading.value && !seriesDetail.value,
);

const isSeasonSelected = (entry: any): boolean => {
  if (!entry?.edition || selectedEditionId.value == null) return false;
  return Number(entry.edition.id) === Number(selectedEditionId.value);
};

const resolveDefaultEditionId = (series: any): number | null => {
  if (!series) return null;
  const seasons: any[] = series.seasons ?? [];

  // 1. Honor explicit ?editionId query if it belongs to this series' seasons
  const queryEditionRaw = route.query.editionId;
  const queryEditionId =
    typeof queryEditionRaw === "string" ? Number(queryEditionRaw) : NaN;
  if (!Number.isNaN(queryEditionId)) {
    const match = seasons.find(
      (entry) =>
        entry.edition && Number(entry.edition.id) === queryEditionId,
    );
    if (match?.edition) return Number(match.edition.id);
  }

  // 2. Latest active season if this league was held in it
  if (series.latestSeasonEdition?.id != null) {
    return Number(series.latestSeasonEdition.id);
  }

  // 3. Otherwise, the most recent edition in which it was held
  if (series.defaultEdition?.id != null) {
    return Number(series.defaultEdition.id);
  }

  return null;
};

const loadEditionData = (editionId: number) => {
  leagueDetail.value = null;
  myEditionRequests.value = [];
  leagueStore.getLeagueById(editionId);
  competitionStore.getPublicGroups(editionId);
  competitionStore.getPublicBracket(editionId);
  if (token.value) {
    leagueStore.getMyEditionRequests(editionId, { silent: true });
  }
};

const selectSeason = (entry: any) => {
  if (!entry?.edition) return;
  const nextId = Number(entry.edition.id);
  if (nextId === selectedEditionId.value) return;
  selectedEditionId.value = nextId;
  router.replace({
    query: { ...route.query, editionId: String(nextId) },
  });
};

const loadSeries = async (id: string) => {
  seriesDetail.value = null;
  leagueDetail.value = null;
  selectedEditionId.value = null;
  competitionStore.resetCompetition();

  const data = await leagueStore.getPublicSeriesById(id);
  const initialEditionId = resolveDefaultEditionId(data);
  selectedEditionId.value = initialEditionId;
};

watch(selectedEditionId, (nextId) => {
  if (nextId == null) {
    leagueDetail.value = null;
    competitionStore.resetCompetition();
    return;
  }
  loadEditionData(nextId);
});

watch(seriesId, (nextSeriesId) => {
  loadSeries(nextSeriesId);
});

onMounted(() => {
  loadSeries(seriesId.value);
});

const onTeamRegistered = () => {
  if (selectedEditionId.value == null) return;
  leagueStore.getLeagueById(selectedEditionId.value);
  competitionStore.getPublicGroups(selectedEditionId.value);
  if (token.value) {
    leagueStore.getMyEditionRequests(selectedEditionId.value, { silent: true });
  }
};

const requestsSectionOpen = ref(true);
const cancelDialogOpen = ref(false);
const cancelRequestTarget = ref<any>(null);

const openCancelDialog = (req: any) => {
  cancelRequestTarget.value = req;
  cancelDialogOpen.value = true;
};

const confirmCancelEditionRequest = async () => {
  if (selectedEditionId.value == null || !cancelRequestTarget.value) return;
  const requestId = cancelRequestTarget.value.id;
  const updated = await leagueStore.cancelEditionRegistrationRequest(
    selectedEditionId.value,
    requestId,
  );
  if (updated) {
    cancelDialogOpen.value = false;
    cancelRequestTarget.value = null;
    leagueStore.getLeagueById(selectedEditionId.value);
  }
};

const reqStatusLabel = (status: string) => {
  switch (status) {
    case "PENDING":
      return "در انتظار بررسی";
    case "APPROVED":
      return "تایید شده";
    case "REJECTED":
      return "رد شده";
    case "CANCELED":
      return "لغو شده";
    case "EXPIRED":
      return "منقضی شده";
    default:
      return status;
  }
};

const reqStatusClass = (status: string) => {
  switch (status) {
    case "PENDING":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200";
    case "APPROVED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200";
    case "REJECTED":
      return "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300";
  }
};

const infoItems = computed(() => {
  const minP = leagueDetail.value?.minPlayersPerTeam;
  const maxP = leagueDetail.value?.maxPlayersPerTeam;
  const playerRange =
    minP || maxP
      ? minP && maxP
        ? `${minP} تا ${maxP} بازیکن`
        : minP
          ? `حداقل ${minP} بازیکن`
          : `حداکثر ${maxP} بازیکن`
      : null;

  return [
    {
      label: "ظرفیت دوره",
      value: leagueDetail.value?.maxTeams
        ? `${leagueDetail.value?.teamsCount ?? 0} از ${leagueDetail.value.maxTeams} تیم`
        : `${leagueDetail.value?.teamsCount ?? 0} تیم (نامحدود)`,
      icon: IconDocument,
    },
    {
      label: "نحوه ثبت‌نام",
      value:
        leagueDetail.value?.registrationMode === "APPROVAL_REQUIRED"
          ? "نیازمند تایید ادمین"
          : "ثبت‌نام آزاد",
      icon: IconCheckCircle,
    },
    ...(playerRange
      ? [
          {
            label: "تعداد بازیکن هر تیم",
            value: playerRange,
            icon: IconDocument,
          },
        ]
      : []),
    {
      label: "تاریخ شروع",
      value: leagueDetail.value?.startDate ?? "—",
      icon: IconDateNumber,
    },
    {
      label: "تاریخ پایان",
      value: leagueDetail.value?.endDate ?? "—",
      icon: IconDateNumber,
    },
    {
      label: "مهلت ثبت‌نام",
      value: leagueDetail.value?.rosterDeadline ?? "—",
      icon: IconDatePlus,
    },
    {
      label: leagueDetail.value?.minBirthDate
        ? "حداقل تاریخ تولد"
        : "محدودیت سنی",
      value: leagueDetail.value?.minBirthDate ?? "بدون محدودیت سنی",
      icon: IconDate,
    },
    {
      label: "ساختار",
      value: getLeagueFormatLabel(leagueDetail.value?.format),
      icon: IconDocument,
    },
    {
      label: "امتیاز برد",
      value: leagueDetail.value?.winPoints ?? "—",
      icon: IconCheckCircle,
    },
    {
      label: "امتیاز باخت",
      value: leagueDetail.value?.lossPoints ?? "—",
      icon: IconCloseCircle,
    },
    {
      label: "نوع دور گروهی",
      value: getGroupRoundTypeLabel(leagueDetail.value?.groupRoundType),
      icon: IconRefresh,
    },
  ];
});
</script>

<style scoped>
.requests-collapse-wrap {
  display: grid;
  grid-template-rows: 1fr;
}
.requests-collapse-enter-active,
.requests-collapse-leave-active {
  transition:
    grid-template-rows 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.requests-collapse-enter-from,
.requests-collapse-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
  transform: translateY(-4px);
}
</style>
