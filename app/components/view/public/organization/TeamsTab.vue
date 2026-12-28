<template>
  <Card v-if="teams.length === 0" class="w-full shadow-xs! rounded-4xl">
    <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
      <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
      <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
        تیم فعالی برای این باشگاه ثبت نشده است
      </div>
    </CardContent>
  </Card>

  <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-3">
    <NuxtLink
      v-for="team in teams"
      :key="team.id"
      :to="`/teams/${team.id}`"
      class="block"
      :aria-label="`مشاهده تیم ${team.name}`"
    >
      <Card
        class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
      >
        <CardContent class="px-3">
          <div class="w-full flex items-center gap-3">
            <div
              class="w-14 h-14 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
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
                <span class="text-[12px] font-semibold truncate">
                  {{ team.name }}
                </span>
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

            <icon-arrow-left
              class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
            />
          </div>
        </CardContent>
      </Card>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import type { PublicOrganizationDetail } from "~/store/publicProfile/state";

defineProps<{
  teams: PublicOrganizationDetail["teams"];
}>();
</script>
