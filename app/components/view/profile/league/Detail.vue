<template>
  <div>
    <!-- Skeleton content: shown while edition detail is loading -->
    <Card
      v-if="isLeagueDetailLoading"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      aria-hidden="true"
    >
      <CardContent class="tw-py-2">
        <div class="w-full flex justify-start items-center gap-3">
          <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
          <div class="flex flex-col gap-1.5">
            <Skeleton class="h-5.75 w-36 rounded-md" />
            <Skeleton class="h-5 w-28 rounded-md" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 mt-3 lg:grid-cols-1 xl:grid-cols-3">
          <Skeleton
            v-for="n in 3"
            :key="`detail-date-skeleton-${n}`"
            class="h-20 w-full rounded-lg lg:h-10 xl:h-20"
          />
        </div>
        <div class="w-full mt-4">
          <Skeleton class="w-full h-8 rounded-md" />
        </div>
      </CardContent>
    </Card>

    <!-- Real content -->
    <Card v-else-if="leagueDetail" class="w-full shadow-xs! rounded-4xl py-5 gap-4">
      <CardContent class="tw-py-2">
        <div class="w-full flex justify-start items-center gap-3">
          <div
            class="shrink-0 w-20 h-20 rounded-full border border-gray-200 dark:border-gray-700 bg-primary flex justify-center items-center overflow-hidden"
          >
            <img
              v-if="leagueDetail?.series?.logoUrl"
              :src="leagueDetail.series.logoUrl"
              :alt="leagueDetail?.series?.name ?? 'لوگوی لیگ'"
              class="w-full h-full object-cover"
            />
            <icon-cup v-else class="size-9 text-white" />
          </div>
          <div class="flex flex-col gap-1 min-w-0 flex-1">
            <div class="flex flex-wrap justify-start items-center gap-1.5 min-w-0">
              <div class="text-[12px] font-semibold truncate">
                {{ leagueDetail?.series?.name ?? "—" }}
              </div>
              <span
                :class="
                  cn(
                    'w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5',
                    getLeagueStatusClass(leagueDetail?.status),
                  )
                "
              >
                {{ getLeagueStatusLabel(leagueDetail?.status) }}
              </span>
            </div>
            <div
              class="flex flex-wrap justify-start items-center gap-1.5 mt-0.5 text-[10px] text-gray-600 dark:text-gray-300"
            >
              <span v-if="leagueDetail?.season?.name">
                {{ leagueDetail.season.name }}
              </span>
              <span v-if="leagueDetail?.season?.name && leagueDetail?.ageCategory?.name">
                |
              </span>
              <span v-if="leagueDetail?.ageCategory?.name">
                {{ leagueDetail.ageCategory.name }}
              </span>
              <template
                v-if="
                  leagueDetail?.teamsCount !== undefined &&
                  leagueDetail?.teamsCount !== null
                "
              >
                <span>|</span>
                <span>
                  {{
                    leagueDetail?.maxTeams
                      ? `${leagueDetail.teamsCount} از ${leagueDetail.maxTeams} تیم`
                      : `${leagueDetail.teamsCount} تیم`
                  }}
                </span>
              </template>
            </div>
          </div>
        </div>

        <div
          v-if="leagueDetail?.startDate || leagueDetail?.endDate || leagueDetail?.rosterDeadline"
          class="grid grid-cols-3 gap-2 mt-3 lg:grid-cols-1 xl:grid-cols-3"
        >
          <div
            v-if="leagueDetail?.startDate"
            class="flex flex-col justify-center items-center gap-1.5 p-2.5 rounded-lg border border-gray-200 dark:border-gray-500 lg:flex-row lg:justify-between lg:px-3 lg:py-2 xl:flex-col xl:justify-center xl:p-2.5"
          >
            <div class="flex flex-col items-center gap-1 lg:flex-row lg:gap-2 xl:flex-col xl:gap-1">
              <icon-date-number class="size-5 shrink-0 text-gray-400 dark:text-gray-300" />
              <div class="text-[9px] text-gray-600 dark:text-gray-300 whitespace-nowrap">تاریخ شروع</div>
            </div>
            <div class="text-[11px] font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap tabular-nums">
              {{ leagueDetail.startDate }}
            </div>
          </div>
          <div
            v-if="leagueDetail?.endDate"
            class="flex flex-col justify-center items-center gap-1.5 p-2.5 rounded-lg border border-gray-200 dark:border-gray-500 lg:flex-row lg:justify-between lg:px-3 lg:py-2 xl:flex-col xl:justify-center xl:p-2.5"
          >
            <div class="flex flex-col items-center gap-1 lg:flex-row lg:gap-2 xl:flex-col xl:gap-1">
              <icon-date-number class="size-5 shrink-0 text-gray-400 dark:text-gray-300" />
              <div class="text-[9px] text-gray-600 dark:text-gray-300 whitespace-nowrap">تاریخ پایان</div>
            </div>
            <div class="text-[11px] font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap tabular-nums">
              {{ leagueDetail.endDate }}
            </div>
          </div>
          <div
            v-if="leagueDetail?.rosterDeadline"
            class="flex flex-col justify-center items-center gap-1.5 p-2.5 rounded-lg border border-gray-200 dark:border-gray-500 lg:flex-row lg:justify-between lg:px-3 lg:py-2 xl:flex-col xl:justify-center xl:p-2.5"
          >
            <div class="flex flex-col items-center gap-1 lg:flex-row lg:gap-2 xl:flex-col xl:gap-1">
              <icon-date-plus class="size-5 shrink-0 text-gray-400 dark:text-gray-300" />
              <div class="text-[9px] text-gray-600 dark:text-gray-300 whitespace-nowrap">مهلت ثبت‌نام</div>
            </div>
            <div class="text-[11px] font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap tabular-nums">
              {{ leagueDetail.rosterDeadline }}
            </div>
          </div>
        </div>

        <div
          v-if="leagueDetail?.description"
          class="w-full text-[11px] text-gray-600 dark:text-gray-300 text-justify mt-3"
        >
          {{ leagueDetail.description }}
        </div>

        <div class="w-full mt-3 flex flex-col gap-2">
          <Button
            v-if="leagueDetail?.can?.registerTeam"
            class="w-full px-4 text-[11px] dark:text-gray-300"
            size="sm"
            :aria-label="
              leagueDetail?.registrationMode === 'APPROVAL_REQUIRED'
                ? 'ارسال درخواست ثبت‌نام'
                : 'ثبت تیم در لیگ'
            "
            @click="registerDrawerOpen = true"
          >
            <icon-plus class="size-5" />
            {{
              leagueDetail?.registrationMode === "APPROVAL_REQUIRED"
                ? "ارسال درخواست ثبت‌نام"
                : "ثبت تیم در لیگ"
            }}
          </Button>
          <div
            v-else-if="leagueDetail?.registerLock"
            class="rounded-2xl border border-amber-300/70 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-950/30 px-3 py-2 text-[10px] text-amber-800 dark:text-amber-200"
          >
            {{ leagueDetail.registerLock.message }}
          </div>
          <Button
            v-if="publicCompetitionRoute"
            as-child
            variant="outline"
            size="sm"
            class="w-full text-[11px]"
          >
            <NuxtLink
              :to="publicCompetitionRoute"
              aria-label="مشاهده جدول و بازی‌ها"
            >
              مشاهده جدول و بازی‌ها
            </NuxtLink>
          </Button>
        </div>
      </CardContent>
    </Card>

    <ViewLeagueRegisterTeamDrawer
      v-model:open="registerDrawerOpen"
      :edition-id="editionId"
      :registration-mode="leagueDetail?.registrationMode"
      @registered="emit('registered')"
    />
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import { useLeagueStore } from "~/store/league";

const props = defineProps<{
  editionId: number | string;
  seriesId?: number | string;
}>();

const emit = defineEmits<{
  (e: "registered"): void;
}>();

const leagueStore = useLeagueStore();
const { leagueDetail, leagueDetailLoading } = storeToRefs(leagueStore);
const { getLeagueStatusLabel, getLeagueStatusClass } = useLeagueFormatters();

const isLeagueDetailLoading = computed(
  () => leagueDetailLoading.value && !leagueDetail.value,
);

const registerDrawerOpen = ref(false);

const publicCompetitionRoute = computed(() => {
  const sid = leagueDetail.value?.series?.id ?? props.seriesId;
  if (!sid) return null;
  return {
    path: `/competitions/${sid}`,
    query: { editionId: String(props.editionId) },
  };
});
</script>
