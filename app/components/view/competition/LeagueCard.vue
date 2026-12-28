<template>
  <Card class="w-full shadow-xs! rounded-4xl py-5 gap-4 h-full">
    <CardContent class="tw-py-2 flex flex-col gap-3 h-full">
      <div class="flex justify-between items-start gap-2">
        <div class="flex justify-start items-center gap-3 lg:gap-2.5 min-w-0">
          <div
            class="shrink-0 w-20 h-20 lg:w-14 lg:h-14 rounded-full bg-primary flex justify-center items-center overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            <img
              v-if="league?.series?.logoUrl"
              :src="league.series.logoUrl"
              :alt="league?.series?.name ?? 'لوگوی لیگ'"
              class="w-full h-full object-cover"
            />
            <icon-cup v-else class="size-9 lg:size-7 text-white" />
          </div>
          <div class="flex flex-col gap-1 min-w-0">
            <div class="text-[12px] font-semibold truncate">
              {{ league?.series?.name ?? league?.name ?? "—" }}
            </div>
            <div
              class="flex justify-start items-center gap-1 text-[10px] text-gray-600 dark:text-gray-300"
            >
              <span>{{ league?.season?.name ?? "—" }}</span>
              <span>|</span>
              <span>{{ league?.ageCategory?.name ?? "—" }}</span>
            </div>
          </div>
        </div>
        <span
          :class="
            cn(
              'w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5',
              getLeagueStatusClass(league?.status),
            )
          "
        >
          {{ getLeagueStatusLabel(league?.status) }}
        </span>
      </div>

      <div class="grid grid-cols-3 gap-3 lg:gap-2">
        <div
          class="flex flex-col justify-center items-center gap-2 lg:gap-1.5 p-3 lg:p-2 rounded-lg border border-gray-200 dark:border-gray-500"
        >
          <icon-date-number class="size-6 lg:size-5 text-gray-400 dark:text-gray-300" />
          <div
            class="text-gray-600 dark:text-gray-300 flex flex-col justify-center items-center gap-0.5"
          >
            <div class="text-[9px] whitespace-nowrap">تاریخ شروع</div>
            <div class="text-[12px] lg:text-[10px] tabular-nums">
              {{ league?.startDate ?? "—" }}
            </div>
          </div>
        </div>
        <div
          class="flex flex-col justify-center items-center gap-2 lg:gap-1.5 p-3 lg:p-2 rounded-lg border border-gray-200 dark:border-gray-500"
        >
          <icon-date-number class="size-6 lg:size-5 text-gray-400 dark:text-gray-300" />
          <div
            class="text-gray-600 dark:text-gray-300 flex flex-col justify-center items-center gap-0.5"
          >
            <div class="text-[9px] whitespace-nowrap">تاریخ پایان</div>
            <div class="text-[12px] lg:text-[10px] tabular-nums">
              {{ league?.endDate ?? "—" }}
            </div>
          </div>
        </div>
        <div
          class="flex flex-col justify-center items-center gap-2 lg:gap-1.5 p-3 lg:p-2 rounded-lg border border-gray-200 dark:border-gray-500"
        >
          <icon-date-plus class="size-6 lg:size-5 text-gray-400 dark:text-gray-300" />
          <div
            class="text-gray-600 dark:text-gray-300 flex flex-col justify-center items-center gap-0.5"
          >
            <div class="text-[9px] whitespace-nowrap">مهلت ثبت‌نام</div>
            <div class="text-[12px] lg:text-[10px] tabular-nums">
              {{ league?.rosterDeadline ?? "—" }}
            </div>
          </div>
        </div>
      </div>

      <div
        :class="
          cn(
            'mt-auto grid gap-2',
            league?.can?.registerTeam ? 'grid-cols-2' : 'grid-cols-1',
          )
        "
      >
        <Button
          v-if="league?.can?.registerTeam"
          size="sm"
          class="w-full dark:text-gray-300"
          aria-label="ثبت تیم در لیگ"
          @click="
            emit('register', {
              editionId: league.id,
              registrationMode: league.registrationMode,
            })
          "
        >
          <icon-plus class="size-4" />
          ثبت تیم
        </Button>
        <Button
          size="sm"
          :variant="league?.can?.registerTeam ? 'outline' : 'default'"
          :class="
            cn(
              'w-full',
              !league?.can?.registerTeam && 'dark:text-gray-300',
            )
          "
          aria-label="مشاهده لیگ"
          @click="goToLeague"
        >
          مشاهده
        </Button>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";

const props = defineProps<{
  league: any;
}>();

export type RegisterTriggerPayload = {
  editionId: number | string;
  registrationMode?: "OPEN" | "APPROVAL_REQUIRED";
};

const emit = defineEmits<{
  (e: "register", payload: RegisterTriggerPayload): void;
}>();

const router = useRouter();
const { getLeagueStatusLabel, getLeagueStatusClass } = useLeagueFormatters();

const goToLeague = () => {
  const seriesId = props.league?.series?.id;
  if (seriesId == null) return;
  router.push({
    path: `/competitions/${seriesId}`,
    query: props.league?.id != null ? { editionId: String(props.league.id) } : {},
  });
};
</script>
