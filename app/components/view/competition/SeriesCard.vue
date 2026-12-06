<template>
  <NuxtLink
    :to="`/competitions/${series.id}`"
    class="block"
    :aria-label="`مشاهده ${series?.name ?? 'لیگ'}`"
  >
    <Card
      class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
    >
      <CardContent class="px-3">
        <div class="w-full flex justify-start items-center gap-3">
          <div
            class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
          >
            <img
              v-if="series?.logoUrl"
              :src="series.logoUrl"
              :alt="series?.name ?? 'لوگوی لیگ'"
              class="w-full h-full object-cover"
            />
            <icon-cup v-else class="size-7 text-white" />
          </div>

          <div class="flex-1 min-w-0 flex flex-col gap-1">
            <div class="flex items-center gap-2 min-w-0">
              <div class="text-[14px] font-semibold truncate">
                {{ series?.name ?? "—" }}
              </div>
              <span
                :class="
                  cn(
                    'w-fit shrink-0 text-[10px] font-semibold rounded-full px-2 py-0.5',
                    getLeagueStatusClass(effectiveStatus),
                  )
                "
              >
                {{ getLeagueStatusLabel(effectiveStatus) }}
              </span>
            </div>

            <div
              class="flex flex-wrap items-center gap-1.5 text-[12px] text-gray-600 dark:text-gray-300"
            >
              <span>{{ series?.ageCategory?.name ?? "—" }}</span>
              <template v-if="metaText">
                <span>|</span>
                <span class="text-gray-500 dark:text-gray-400">
                  {{ metaText }}
                </span>
              </template>
            </div>
          </div>

          <div
            class="flex items-center gap-1 text-[13px] font-semibold text-gray-600 dark:text-gray-300 shrink-0"
          >
            <span>مشاهده</span>
            <icon-arrow-left class="size-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  </NuxtLink>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";

const props = defineProps<{
  series: any;
}>();

const { getLeagueStatusLabel, getLeagueStatusClass } = useLeagueFormatters();

const effectiveStatus = computed<string>(
  () => props.series?.latestSeasonEdition?.status ?? "NOT_HELD",
);

const metaText = computed<string>(() => {
  const latest = props.series?.latestSeasonEdition;
  if (latest) {
    if (latest.status === "REGISTRATION" && latest.rosterDeadline) {
      return `مهلت ثبت‌نام: ${latest.rosterDeadline}`;
    }
    if (latest.teamsCount != null) {
      return `${latest.teamsCount} تیم`;
    }
    return "";
  }
  const fallbackSeason = props.series?.defaultEdition?.season?.name;
  if (fallbackSeason) {
    return `آخرین برگزاری: ${fallbackSeason}`;
  }
  return "هنوز برگزار نشده";
});
</script>
