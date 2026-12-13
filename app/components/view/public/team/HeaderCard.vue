<template>
  <Card class="w-full shadow-xs! rounded-4xl py-5 gap-3">
    <CardContent class="px-5 flex flex-col gap-3.5">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-16 h-16 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden"
        >
          <img
            v-if="team.logoUrl"
            :src="team.logoUrl"
            :alt="team.name"
            class="w-full h-full object-cover"
          />
          <img
            v-else
            :src="teamLogo"
            alt="لوگوی تیم"
            class="w-full h-full object-cover p-2"
          />
        </div>

        <div class="flex-1 min-w-0 flex flex-col gap-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-[14px] font-bold truncate">
              {{ team.name }}
            </h1>
            <span
              v-if="team.ageCategory"
              class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
            >
              {{ team.ageCategory.name }}
            </span>
          </div>

          <div
            v-if="team.foundedDate"
            class="text-[10px] text-gray-500 dark:text-gray-400"
          >
            تأسیس: {{ team.foundedDate }}
          </div>
        </div>
      </div>

      <NuxtLink
        :to="`/organizations/${team.organization.id}`"
        class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 px-3 py-2 flex items-center justify-between gap-2 transition hover:shadow-glow-primary"
        :aria-label="`مشاهده سازمان ${team.organization.name}`"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div
            class="w-8 h-8 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              v-if="team.organization.logoUrl"
              :src="team.organization.logoUrl"
              :alt="team.organization.name"
              class="w-full h-full object-cover"
            />
            <icon-building v-else class="size-4 text-white" />
          </div>

          <div class="min-w-0 flex flex-col">
            <span class="text-[11px] font-semibold truncate">
              {{ team.organization.name }}
            </span>
            <span
              v-if="team.organization.city"
              class="text-[9px] text-gray-500 dark:text-gray-400 truncate"
            >
              {{ team.organization.city }}
            </span>
          </div>
        </div>

        <icon-arrow-left
          class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
        />
      </NuxtLink>

      <div
        v-if="team.recentForm.length > 0"
        class="flex items-center justify-between gap-2 pt-0.5"
      >
        <span class="text-[10px] text-gray-500 dark:text-gray-400">
          فرم اخیر:
        </span>
        <div class="flex items-center gap-1">
          <span
            v-for="(item, idx) in team.recentForm"
            :key="`form-${idx}`"
            :class="
              cn(
                'rounded-full px-2 py-0.5 text-[9px] font-semibold',
                item === 'W'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
              )
            "
          >
            {{ item === "W" ? "برد" : "باخت" }}
          </span>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import teamLogo from "~/assets/img/icon/team.png";
import type { PublicTeamDetail } from "~/store/publicProfile/state";

defineProps<{
  team: PublicTeamDetail;
}>();
</script>
