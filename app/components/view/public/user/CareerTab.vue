<template>
  <Card v-if="careerHistory.length === 0" class="w-full shadow-xs! rounded-4xl">
    <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
      <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
      <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
        سابقه عضویت تیمی ثبت نشده است
      </div>
    </CardContent>
  </Card>

  <div v-else class="flex flex-col gap-2">
    <Card
      v-for="(entry, idx) in careerHistory"
      :key="`career-${entry.season.id}-${entry.team.id}-${entry.role}-${idx}`"
      class="w-full shadow-xs! rounded-4xl py-3.5 gap-0"
    >
      <CardContent class="px-4 flex items-center gap-3">
        <NuxtLink
          :to="`/teams/${entry.team.id}`"
          class="w-12 h-12 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden"
          :aria-label="`مشاهده تیم ${entry.team.name}`"
        >
          <img
            v-if="entry.team.logoUrl"
            :src="entry.team.logoUrl"
            :alt="entry.team.name"
            class="w-full h-full object-cover"
          />
          <img
            v-else
            :src="teamLogo"
            alt="لوگوی تیم"
            class="w-full h-full object-cover p-1.5"
          />
        </NuxtLink>

        <div class="flex-1 min-w-0 flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <NuxtLink
              :to="`/teams/${entry.team.id}`"
              class="text-[12px] font-semibold truncate hover:opacity-80 transition-opacity"
            >
              {{ entry.team.name }}
            </NuxtLink>
            <span
              class="shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              {{ roleText(entry) }}
            </span>
          </div>

          <div
            class="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400"
          >
            <NuxtLink
              :to="`/organizations/${entry.organization.id}`"
              class="hover:opacity-80 transition-opacity truncate"
            >
              {{ entry.organization.name }}
            </NuxtLink>
            <span>·</span>
            <span class="shrink-0">{{ entry.season.name }}</span>
            <template v-if="entry.team.ageCategory">
              <span>·</span>
              <span class="shrink-0">{{ entry.team.ageCategory.name }}</span>
            </template>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import type { PublicUserDetail } from "~/store/publicProfile/state";

type CareerEntry = PublicUserDetail["careerHistory"][number];

defineProps<{
  careerHistory: PublicUserDetail["careerHistory"];
}>();

const roleText = (entry: CareerEntry): string => {
  if (entry.role === "PLAYER") {
    return entry.jerseyNumber !== null && entry.jerseyNumber !== undefined
      ? `بازیکن #${entry.jerseyNumber}`
      : "بازیکن";
  }
  if (entry.role === "COACH") {
    return entry.isHeadCoach ? "سرمربی" : "مربی";
  }
  return entry.role;
};
</script>
