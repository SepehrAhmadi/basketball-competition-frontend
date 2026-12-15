<script setup lang="ts">
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import defaultAvatar from "~/assets/img/avatar.png";
import type { BoxScorePlayerRow } from "./MatchOverviewTab.vue";

const props = defineProps<{
  open: boolean;
  player: BoxScorePlayerRow | null;
  teamName: string;
  isLive?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
}>();

const formatShooting = (
  made: number,
  att: number,
  pct: number | null | undefined,
): string => {
  const ratio = `${made}/${att}`;
  if (pct === null || pct === undefined) return ratio;
  return `${ratio} (${pct}%)`;
};

const highlightStats = computed(() => {
  if (!props.player) return [];
  return [
    { label: "امتیاز", value: props.player.points },
    { label: "ریباند", value: props.player.trb },
    { label: "پاس گل", value: props.player.ast },
    { label: "خطا", value: props.player.pf },
  ];
});

const detailRows = computed(() => {
  const p = props.player;
  if (!p) return [];
  return [
    {
      label: "شوت کل (FG)",
      value: formatShooting(p.fgm, p.fga, p.fgPct),
    },
    {
      label: "پرتاب ۲ امتیازی",
      value: formatShooting(p.fg2m, p.fg2a, p.fg2Pct),
    },
    {
      label: "پرتاب ۳ امتیازی",
      value: formatShooting(p.fg3m, p.fg3a, p.fg3Pct),
    },
    {
      label: "پرتاب آزاد (FT)",
      value: formatShooting(p.ftm, p.fta, p.ftPct),
    },
    { label: "مجموع ریباند (REB)", value: String(p.trb) },
    { label: "ریباند حمله (ORB)", value: String(p.orb) },
    { label: "ریباند دفاع (DRB)", value: String(p.drb) },
    { label: "پاس گل (AST)", value: String(p.ast) },
    { label: "توپ‌ربایی (STL)", value: String(p.stl) },
    { label: "بلاک (BLK)", value: String(p.blk) },
    { label: "ترن‌اور (TO)", value: String(p.tov) },
    { label: "خطای فردی (PF)", value: String(p.pf) },
  ];
});
</script>

<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="max-h-[85vh]">
      <div
        dir="rtl"
        class="mx-auto w-full max-w-lg flex flex-col overflow-hidden"
      >
        <DrawerHeader v-if="player" class="text-right pb-3">
          <div class="flex items-center gap-3">
            <div class="relative shrink-0">
              <div
                class="w-14 h-14 rounded-full border border-gray-300 dark:border-gray-700 bg-muted overflow-hidden"
              >
                <img
                  :src="player.photoUrl || defaultAvatar"
                  :alt="player.fullName"
                  class="object-cover w-full h-full"
                />
              </div>
              <span
                v-if="player.jerseyNumber !== null && player.jerseyNumber !== undefined"
                class="absolute -bottom-1 -right-1 min-w-6 h-6 px-1 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center border-2 border-card tabular-nums"
              >
                {{ player.jerseyNumber }}
              </span>
            </div>

            <div class="flex flex-col gap-1 min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <DrawerTitle class="text-sm font-bold truncate">
                  {{ player.fullName }}
                </DrawerTitle>
                <span
                  v-if="isLive && player.isOnCourt"
                  class="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                >
                  داخل زمین
                </span>
                <span
                  v-else-if="player.isStarter"
                  class="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  شروع‌کننده
                </span>
              </div>

              <DrawerDescription class="text-[11px] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{{ teamName }}</span>
                <span v-if="player.positions?.length"
                  >· پست {{ player.positions.join(", ") }}</span
                >
                <span v-if="player.age">· {{ player.age }} ساله</span>
                <span v-if="player.height">· {{ player.height }} سانتی‌متر</span>
              </DrawerDescription>
            </div>
          </div>
        </DrawerHeader>

        <div
          v-if="player"
          class="px-4 pb-4 overflow-y-auto flex-1 flex flex-col gap-4"
        >
          <!-- Highlight Stat Pills -->
          <div class="grid grid-cols-4 gap-2">
            <div
              v-for="item in highlightStats"
              :key="item.label"
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span class="text-sm font-bold tabular-nums">
                {{ item.value }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                {{ item.label }}
              </span>
            </div>
          </div>

          <!-- Full Stat Breakdown -->
          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 px-3.5 divide-y divide-gray-100 dark:divide-gray-800"
          >
            <div
              v-for="row in detailRows"
              :key="row.label"
              class="flex items-center justify-between py-2.5 text-[11px]"
            >
              <span class="text-gray-500 dark:text-gray-400">
                {{ row.label }}
              </span>
              <span
                :class="
                  cn(
                    'font-semibold tabular-nums',
                    row.label.includes('خطای') &&
                      player.pf >= 5 &&
                      'text-red-600 dark:text-red-400',
                  )
                "
              >
                {{ row.value }}
              </span>
            </div>
          </div>
        </div>

        <DrawerFooter class="border-t border-gray-200 dark:border-gray-800">
          <Button
            v-if="player?.userId"
            as-child
            class="w-full rounded-full dark:text-gray-300"
          >
            <NuxtLink
              :to="`/users/${player.userId}`"
              @click="emit('update:open', false)"
            >
              مشاهده پروفایل کامل بازیکن
            </NuxtLink>
          </Button>
          <DrawerClose as-child>
            <Button variant="outline" class="w-full rounded-full">
              بستن
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>
