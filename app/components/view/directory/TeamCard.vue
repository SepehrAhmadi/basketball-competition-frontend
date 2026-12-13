<template>
  <NuxtLink
    :to="`/teams/${team.id}`"
    class="block"
    :aria-label="`مشاهده تیم ${team.name}`"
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
            <div class="flex items-center gap-2 min-w-0">
              <div class="text-[12px] font-semibold truncate">
                {{ team.name }}
              </div>
              <span
                class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
              >
                تیم
              </span>
            </div>

            <div
              class="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400"
            >
              <span class="truncate">{{ team.organization.name }}</span>
              <template v-if="team.ageCategory">
                <span>·</span>
                <span class="shrink-0">{{ team.ageCategory.name }}</span>
              </template>
            </div>
          </div>

          <icon-arrow-left
            class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
          />
        </div>
      </CardContent>
    </Card>
  </NuxtLink>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import type { DirectoryTeamCard } from "~/store/directory/state";

defineProps<{
  team: DirectoryTeamCard;
}>();
</script>
