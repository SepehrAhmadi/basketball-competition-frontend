<template>
  <section class="mb-5 px-3!">
    <div
      class="flex justify-between items-center gap-2 mb-2 text-gray-600 dark:text-gray-200"
    >
      <div class="flex items-center gap-2">
        <icon-user class="size-3.75" />
        <div class="text-[11px] font-medium">وضعیت من</div>
      </div>

      <NuxtLink
        to="/profile?tab=games"
        class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
        aria-label="مشاهده بازی‌های من"
      >
        <span>بازی‌های من</span>
        <icon-arrow-left class="size-3.5" />
      </NuxtLink>
    </div>

    <div class="flex flex-col gap-2">
      <div v-if="activeUpcomingGame" class="flex flex-col gap-1">
        <div class="flex items-center gap-1.5 px-1">
          <span
            v-if="status.liveGame"
            class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
            aria-hidden="true"
          />
          <span class="text-[10px] text-gray-500 dark:text-gray-300">
            {{ status.liveGame ? "بازی زنده من" : "بازی بعدی من" }}
          </span>
        </div>
        <ViewHomeMinimalGameCard :game="activeUpcomingGame" />
      </div>

      <div v-if="status.lastGame" class="flex flex-col gap-1">
        <div class="px-1 text-[10px] text-gray-500 dark:text-gray-300">
          آخرین بازی من
        </div>
        <ViewHomeMinimalGameCard :game="status.lastGame" />
        <Card
          v-if="status.lastGame.myPlayerStats"
          class="w-full shadow-xs! rounded-2xl py-2 gap-0"
        >
          <CardContent class="px-3">
            <div class="grid grid-cols-4 gap-2 text-center">
              <div class="flex flex-col items-center gap-0.5">
                <span class="text-[8px] text-gray-500 dark:text-gray-400">
                  امتیاز
                </span>
                <span class="text-[12px] font-bold">
                  {{ status.lastGame.myPlayerStats.points }}
                </span>
              </div>
              <div class="flex flex-col items-center gap-0.5">
                <span class="text-[8px] text-gray-500 dark:text-gray-400">
                  ریباند
                </span>
                <span class="text-[12px] font-bold">
                  {{ status.lastGame.myPlayerStats.trb }}
                </span>
              </div>
              <div class="flex flex-col items-center gap-0.5">
                <span class="text-[8px] text-gray-500 dark:text-gray-400">
                  پاس گل
                </span>
                <span class="text-[12px] font-bold">
                  {{ status.lastGame.myPlayerStats.ast }}
                </span>
              </div>
              <div class="flex flex-col items-center gap-0.5">
                <span class="text-[8px] text-gray-500 dark:text-gray-400">
                  کارایی
                </span>
                <span class="text-[12px] font-bold">
                  {{ status.lastGame.myPlayerStats.eff }}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { HomeMyStatus } from "~/store/home/state";

const props = defineProps<{
  status: HomeMyStatus;
}>();

const activeUpcomingGame = computed(
  () => props.status.liveGame ?? props.status.nextGame ?? null,
);
</script>
