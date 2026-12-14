<template>
  <div class="flex flex-col gap-3">
    <!-- Season chips or chips skeleton -->
    <div
      v-if="loading && !roster"
      class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      aria-hidden="true"
    >
      <Skeleton
        v-for="n in 3"
        :key="`roster-chip-skel-${n}`"
        class="h-7 w-18 rounded-full shrink-0"
      />
    </div>

    <div
      v-else-if="availableSeasons.length > 0"
      class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
    >
      <button
        v-for="season in availableSeasons"
        :key="season.id"
        type="button"
        :aria-pressed="activeSeasonId === season.id"
        :class="
          cn(
            'shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition-colors whitespace-nowrap cursor-pointer',
            activeSeasonId === season.id
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
          )
        "
        @click="emit('selectSeason', season.id)"
      >
        {{ season.name }}
      </button>
    </div>

    <!-- Loading skeleton (initial or switching season) -->
    <div v-if="loading" class="flex flex-col gap-3" aria-hidden="true">
      <div class="flex flex-col gap-2">
        <Skeleton class="h-3.5 w-16 rounded-md mx-1" />
        <Card class="w-full shadow-xs! rounded-4xl py-3 px-1">
          <CardContent class="px-3 flex items-center gap-3">
            <Skeleton class="w-12 h-12 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-1.5">
              <div class="flex items-center gap-2">
                <Skeleton class="h-4 w-28 rounded-md" />
                <Skeleton class="h-4 w-12 rounded-full" />
              </div>
              <Skeleton class="h-3 w-20 rounded-md" />
            </div>
            <Skeleton class="size-4 rounded-md shrink-0" />
          </CardContent>
        </Card>
      </div>

      <div class="flex flex-col gap-2">
        <Skeleton class="h-3.5 w-16 rounded-md mx-1" />
        <Card
          v-for="n in 4"
          :key="`roster-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-3 px-1"
        >
          <CardContent class="px-3 flex items-center gap-3">
            <Skeleton class="w-12 h-12 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-1.5">
              <Skeleton class="h-4 w-32 rounded-md" />
              <Skeleton class="h-3 w-36 rounded-md" />
            </div>
            <Skeleton class="size-4 rounded-md shrink-0" />
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Empty state -->
    <Card
      v-else-if="
        !roster || (roster.coaches.length === 0 && roster.players.length === 0)
      "
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          عضوی برای این فصل ثبت نشده است
        </div>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Coaches -->
      <div v-if="roster.coaches.length > 0" class="flex flex-col gap-2">
        <div class="text-[11px] font-medium text-gray-600 dark:text-gray-200 px-1">
          کادر فنی
        </div>

        <NuxtLink
          v-for="coach in roster.coaches"
          :key="`coach-${coach.userId}`"
          :to="`/users/${coach.userId}`"
          class="block"
          :aria-label="`مشاهده پروفایل ${coach.fullName}`"
        >
          <Card
            class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
          >
            <CardContent class="px-3 flex items-center gap-3">
              <div
                class="w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
              >
                <img
                  :src="coach.photoUrl || defaultAvatar"
                  :alt="coach.fullName"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="flex-1 min-w-0 flex flex-col gap-1">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-[12px] font-semibold truncate">
                    {{ coach.fullName }}
                  </span>
                  <span
                    class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
                  >
                    {{ coach.isHeadCoach ? "سرمربی" : "مربی" }}
                  </span>
                </div>

                <div
                  v-if="coach.degree"
                  class="text-[10px] text-gray-500 dark:text-gray-400"
                >
                  مدرک: {{ coach.degree }}
                </div>
              </div>

              <icon-arrow-left
                class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
              />
            </CardContent>
          </Card>
        </NuxtLink>
      </div>

      <!-- Players -->
      <div v-if="roster.players.length > 0" class="flex flex-col gap-2">
        <div class="text-[11px] font-medium text-gray-600 dark:text-gray-200 px-1">
          بازیکنان
        </div>

        <NuxtLink
          v-for="player in roster.players"
          :key="`player-${player.userId}`"
          :to="`/users/${player.userId}`"
          class="block"
          :aria-label="`مشاهده پروفایل ${player.fullName}`"
        >
          <Card
            class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
          >
            <CardContent class="px-3 flex items-center gap-3">
              <div class="relative shrink-0">
                <div
                  class="w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 bg-muted overflow-hidden"
                >
                  <img
                    :src="player.photoUrl || defaultAvatar"
                    :alt="player.fullName"
                    class="w-full h-full object-cover"
                  />
                </div>
                <span
                  v-if="
                    player.jerseyNumber !== null &&
                    player.jerseyNumber !== undefined
                  "
                  class="absolute -bottom-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center border-2 border-card tabular-nums"
                >
                  {{ player.jerseyNumber }}
                </span>
              </div>

              <div class="flex-1 min-w-0 flex flex-col gap-1">
                <span class="text-[12px] font-semibold truncate">
                  {{ player.fullName }}
                </span>
                <div
                  class="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400"
                >
                  <span v-if="player.positions?.length"
                    >پست {{ player.positions.join(", ") }}</span
                  >
                  <template v-if="player.age">
                    <span v-if="player.positions?.length">·</span>
                    <span>{{ player.age }} ساله</span>
                  </template>
                  <template v-if="player.height">
                    <span v-if="player.positions?.length || player.age">·</span>
                    <span>{{ player.height }} سانتی‌متر</span>
                  </template>
                </div>
              </div>

              <icon-arrow-left
                class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
              />
            </CardContent>
          </Card>
        </NuxtLink>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import defaultAvatar from "~/assets/img/avatar.png";
import type { PublicTeamRoster } from "~/store/publicProfile/state";

const props = defineProps<{
  roster: PublicTeamRoster | null;
  loading: boolean;
  selectedSeasonId: number | null;
}>();

const emit = defineEmits<{
  (e: "selectSeason", seasonId: number): void;
}>();

const availableSeasons = computed(() => props.roster?.availableSeasons ?? []);

const activeSeasonId = computed(
  () => props.selectedSeasonId ?? props.roster?.season?.id ?? null,
);
</script>
