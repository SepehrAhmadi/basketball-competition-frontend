<template>
  <section v-if="leaderCards.length > 0" class="mb-5 px-3!">
    <div
      class="flex justify-between items-center gap-2 mb-2 text-gray-600 dark:text-gray-200"
    >
      <div class="flex items-center gap-2 min-w-0">
        <icon-chart class="size-3.75 shrink-0" />
        <div class="text-[11px] font-medium truncate">برترین‌های فصل</div>
        <span
          v-if="leaders.season?.name"
          class="text-[9px] rounded-full px-2 py-0.5 shrink-0 bg-card border border-border/70 text-gray-600 dark:text-gray-300"
        >
          {{ leaders.season.name }}
        </span>
      </div>

      <NuxtLink
        to="/reports"
        class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300 shrink-0"
        aria-label="گزارش کامل"
      >
        <span>گزارش کامل</span>
        <icon-arrow-left class="size-3.5" />
      </NuxtLink>
    </div>

    <div class="grid grid-cols-2 gap-2">
      <NuxtLink
        v-for="card in leaderCards"
        :key="card.key"
        :to="`/users/${card.item.userId}`"
        class="block"
        :aria-label="`${card.label}: ${card.item.fullName}`"
      >
        <Card
          class="w-full shadow-xs! rounded-3xl py-3 gap-0 h-full transition hover:shadow-glow-primary"
        >
          <CardContent class="px-3 flex flex-col gap-2">
            <div class="flex items-center justify-between gap-1">
              <span class="text-[9px] text-gray-500 dark:text-gray-400">
                {{ card.label }}
              </span>
              <span
                class="text-[11px] font-bold rounded-full px-2 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
              >
                {{ card.item.value }}
              </span>
            </div>

            <div class="flex items-center gap-2 min-w-0">
              <div
                class="shrink-0 w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-muted overflow-hidden"
              >
                <img
                  :src="card.item.photoUrl || defaultAvatar"
                  :alt="card.item.fullName"
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="min-w-0 flex flex-col gap-0.5">
                <div class="text-[10px] font-semibold truncate">
                  {{ card.item.fullName }}
                </div>
                <div class="text-[8px] text-gray-500 dark:text-gray-400 truncate">
                  {{ card.item.team?.name ?? `${card.item.gamesPlayed} بازی` }}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import defaultAvatar from "~/assets/img/avatar.png";
import type { HomeLeaderHighlight, HomeTopLeaders } from "~/store/home/state";

const props = defineProps<{
  leaders: HomeTopLeaders;
}>();

const leaderCards = computed(() => {
  const entries: Array<{
    key: string;
    label: string;
    item: HomeLeaderHighlight | null;
  }> = [
    { key: "eff", label: "برترین کارایی", item: props.leaders.topEff },
    { key: "ppg", label: "امتیازآورترین", item: props.leaders.topScorer },
    { key: "rpg", label: "بیشترین ریباند", item: props.leaders.topRebounder },
    { key: "apg", label: "بیشترین پاس گل", item: props.leaders.topAssister },
  ];
  return entries.filter(
    (entry): entry is { key: string; label: string; item: HomeLeaderHighlight } =>
      entry.item !== null,
  );
});
</script>
