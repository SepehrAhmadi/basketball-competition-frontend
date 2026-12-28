<template>
  <Card v-if="editions.length === 0" class="w-full shadow-xs! rounded-4xl">
    <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
      <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
      <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
        هنوز حضوری در لیگ‌ها ثبت نشده است
      </div>
    </CardContent>
  </Card>

  <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-3">
    <Card
      v-for="edition in editions"
      :key="edition.id"
      class="w-full shadow-xs! rounded-4xl py-4 gap-0"
    >
      <CardContent class="px-4 flex flex-col gap-3">
        <NuxtLink
          :to="`/competitions/${edition.series.id}?editionId=${edition.id}`"
          class="flex items-center justify-between gap-2 hover:opacity-85 transition-opacity"
          :aria-label="`مشاهده لیگ ${edition.series.name}`"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="w-10 h-10 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden"
            >
              <img
                v-if="edition.series.logoUrl"
                :src="edition.series.logoUrl"
                :alt="edition.series.name"
                class="w-full h-full object-cover"
              />
              <icon-cup v-else class="size-5 text-white" />
            </div>

            <div class="min-w-0 flex flex-col gap-0.5">
              <div class="text-[12px] font-semibold truncate">
                {{ edition.series.name }}
              </div>
              <div class="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                {{ edition.season.name }} · {{ edition.series.ageCategory.name }}
              </div>
            </div>
          </div>

          <span
            :class="
              cn(
                'w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5',
                getLeagueStatusClass(edition.status),
              )
            "
          >
            {{ getLeagueStatusLabel(edition.status) }}
          </span>
        </NuxtLink>

        <div
          v-if="edition.teams.length > 0"
          class="pt-2.5 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-1.5"
        >
          <span class="text-[10px] text-gray-500 dark:text-gray-400">
            تیم‌های شرکت‌کننده:
          </span>
          <NuxtLink
            v-for="team in edition.teams"
            :key="team.leagueTeamId"
            :to="`/teams/${team.teamId}`"
            class="rounded-full px-2.5 py-0.5 text-[10px] bg-muted border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200/70 dark:hover:bg-gray-800 transition-colors"
          >
            {{ team.teamName }}
          </NuxtLink>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import type { PublicOrganizationDetail } from "~/store/publicProfile/state";

defineProps<{
  editions: PublicOrganizationDetail["editions"];
}>();

const { getLeagueStatusLabel, getLeagueStatusClass } = useLeagueFormatters();
</script>
