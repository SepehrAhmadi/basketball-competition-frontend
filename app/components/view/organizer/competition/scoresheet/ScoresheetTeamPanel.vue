<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { GameTeamItem } from "~/store/organizer/games/state";
import type { ScoresheetPlayerRow } from "~/store/organizer/scoresheet/state";

const props = defineProps<{
  side: "home" | "away";
  team: GameTeamItem;
  roster: ScoresheetPlayerRow[];
  selectedMemberId: number | null;
  swapOutMemberId: number | null;
  editable: boolean;
  mutating: boolean;
}>();

const emit = defineEmits<{
  (e: "select", memberId: number): void;
  (e: "start-swap", memberId: number): void;
  (e: "cancel-swap"): void;
  (e: "complete-swap", inMemberId: number): void;
  (e: "open-starters"): void;
}>();

const onCourt = computed(() => props.roster.filter((r) => r.isOnCourt));
const bench = computed(() => props.roster.filter((r) => !r.isOnCourt));

const onBenchClick = (memberId: number) => {
  if (
    props.editable &&
    (props.swapOutMemberId !== null || onCourt.value.length < 5)
  ) {
    emit("complete-swap", memberId);
    return;
  }
  emit("select", memberId);
};
</script>

<template>
  <div
    class="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs!"
  >
    <!-- Team Header -->
    <div
      class="mb-2.5 flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3 pt-3 pb-2.5"
    >
      <div class="flex min-w-0 items-center gap-2">
        <div
          class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
        >
          <img
            v-if="team.team.logoUrl"
            :src="team.team.logoUrl"
            :alt="`لوگوی ${team.team.name}`"
            class="h-full w-full object-cover"
          />
          <icon-users
            v-else
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <span class="truncate text-xs font-bold text-foreground">
          {{ team.team.name }}
        </span>
      </div>

      <Button
        v-if="editable"
        type="button"
        variant="outline"
        size="sm"
        :disabled="mutating"
        class="h-7 shrink-0 cursor-pointer gap-1 rounded-full px-2.5 text-[11px]"
        @click="emit('open-starters')"
      >
        <icon-users class="size-3.5" aria-hidden="true" />
        <span>ترکیب ۵ نفره</span>
      </Button>
    </div>

    <!-- On-Court Players -->
    <div
      v-if="onCourt.length === 0"
      class="mx-3 mb-2.5 flex shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/70 bg-muted/30 px-3 py-5 text-center"
    >
      <p class="text-[11.5px] text-muted-foreground">
        هنوز ۵ نفر داخل زمین انتخاب نشده‌اند.
      </p>
      <Button
        v-if="editable"
        type="button"
        size="sm"
        :disabled="mutating"
        class="h-8 cursor-pointer gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-white hover:bg-primary/90"
        @click="emit('open-starters')"
      >
        <icon-users class="size-3.5" aria-hidden="true" />
        <span>انتخاب ۵ نفر شروع‌کننده</span>
      </Button>
    </div>

    <div v-else class="flex shrink-0 flex-col gap-1.5 px-3">
      <div
        v-for="p in onCourt"
        :key="p.leagueTeamMemberId"
        role="button"
        tabindex="0"
        class="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-2.5 py-1.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        :class="[
          selectedMemberId === p.leagueTeamMemberId
            ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
            : p.pf >= 5
              ? 'border-red-300 bg-red-500/5 hover:bg-red-500/10 dark:border-red-500/40'
              : 'border-border/60 bg-muted/25 hover:bg-muted/50',
        ]"
        @click="emit('select', p.leagueTeamMemberId)"
        @keydown.enter.prevent="emit('select', p.leagueTeamMemberId)"
        @keydown.space.prevent="emit('select', p.leagueTeamMemberId)"
      >
        <div class="flex min-w-0 items-center gap-2">
          <span
            class="flex h-8 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-extrabold text-foreground tabular-nums"
          >
            {{ p.jerseyNumber ?? "—" }}
          </span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="truncate text-xs font-semibold text-foreground">
                {{ p.fullName }}
              </span>
              <Badge
                v-if="p.pf >= 5"
                variant="outline"
                class="h-4 shrink-0 rounded-full border-destructive/40 bg-destructive/10 px-1.5 py-0 text-[9.5px] font-semibold text-destructive"
              >
                ۵ خطا
              </Badge>
            </div>
            <Tooltip>
              <TooltipTrigger as-child>
                <div class="mt-1 inline-flex items-center gap-1">
                  <span
                    v-for="dot in 5"
                    :key="dot"
                    class="size-1.5 rounded-full"
                    :class="
                      dot <= p.pf
                        ? p.pf >= 5
                          ? 'bg-red-500'
                          : 'bg-amber-500'
                        : 'bg-muted-foreground/30'
                    "
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ p.pf }} از ۵ خطای شخصی
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-2.5">
          <div class="text-xs font-bold text-foreground tabular-nums">
            {{ p.points }}
            <span class="text-[10px] font-normal text-muted-foreground">
              امتیاز
            </span>
          </div>

          <Tooltip v-if="editable">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  :variant="
                    swapOutMemberId === p.leagueTeamMemberId
                      ? 'default'
                      : 'outline'
                  "
                  size="icon-sm"
                  :disabled="mutating"
                  class="size-7 cursor-pointer rounded-full"
                  :class="
                    swapOutMemberId === p.leagueTeamMemberId
                      ? 'bg-primary text-white hover:bg-primary/90'
                      : ''
                  "
                  aria-label="تعویض بازیکن"
                  @click.stop="
                    swapOutMemberId === p.leagueTeamMemberId
                      ? emit('cancel-swap')
                      : emit('start-swap', p.leagueTeamMemberId)
                  "
                >
                  <icon-exchange class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{
                swapOutMemberId === p.leagueTeamMemberId ? "لغو تعویض" : "تعویض"
              }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>

    <!-- Bench Players -->
    <div
      class="mt-2.5 flex min-h-0 flex-1 flex-col border-t border-border/60 pt-2.5"
    >
      <div
        class="mb-2 flex shrink-0 items-center justify-between gap-2 px-3 text-[11px]"
      >
        <span class="inline-flex items-center gap-1 text-muted-foreground">
          <icon-users class="size-3.5 shrink-0" aria-hidden="true" />
          <span>نیمکت ({{ bench.length }})</span>
          <template v-if="swapOutMemberId !== null">
            — بازیکن جایگزین را انتخاب کنید
          </template>
          <template
            v-else-if="editable && onCourt.length > 0 && onCourt.length < 5"
          >
            — برای ورود کلیک کنید
          </template>
        </span>

        <Button
          v-if="swapOutMemberId !== null"
          type="button"
          variant="ghost"
          size="sm"
          class="h-6 cursor-pointer rounded-full px-2 text-[10.5px] text-muted-foreground hover:text-foreground"
          @click="emit('cancel-swap')"
        >
          لغو تعویض
        </Button>
      </div>

      <div
        v-if="bench.length === 0"
        class="px-3 py-3 text-center text-[11px] text-muted-foreground"
      >
        بازیکنی روی نیمکت نیست.
      </div>

      <div
        v-else
        class="tiny-scroll flex min-h-0 max-h-72 flex-1 flex-col gap-1.5 overflow-y-auto px-3 pb-3 lg:max-h-none"
      >
        <div
          v-for="p in bench"
          :key="p.leagueTeamMemberId"
          role="button"
          tabindex="0"
          class="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-2.5 py-1.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          :class="[
            swapOutMemberId !== null
              ? 'border-primary/40 bg-primary/5 hover:bg-primary/10'
              : selectedMemberId === p.leagueTeamMemberId
                ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                : 'border-border/50 bg-muted/20 hover:bg-muted/45',
          ]"
          @click="onBenchClick(p.leagueTeamMemberId)"
          @keydown.enter.prevent="onBenchClick(p.leagueTeamMemberId)"
          @keydown.space.prevent="onBenchClick(p.leagueTeamMemberId)"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span
              class="flex h-8 w-9 shrink-0 items-center justify-center rounded-xl bg-muted/80 text-sm font-extrabold text-foreground tabular-nums"
            >
              {{ p.jerseyNumber ?? "—" }}
            </span>
            <div class="min-w-0">
              <div class="truncate text-xs font-medium text-foreground">
                {{ p.fullName }}
              </div>
              <Tooltip>
                <TooltipTrigger as-child>
                  <div class="mt-1 inline-flex items-center gap-1">
                    <span
                      v-for="dot in 5"
                      :key="dot"
                      class="size-1.5 rounded-full"
                      :class="
                        dot <= p.pf
                          ? p.pf >= 5
                            ? 'bg-red-500'
                            : 'bg-amber-500'
                          : 'bg-muted-foreground/30'
                      "
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top">
                  {{ p.pf }} از ۵ خطای شخصی
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <span class="text-xs font-bold text-foreground tabular-nums">
              {{ p.points }}
              <span class="text-[10px] font-normal text-muted-foreground">
                امتیاز
              </span>
            </span>
            <Badge
              v-if="swapOutMemberId !== null"
              variant="secondary"
              class="h-5 rounded-full px-2 py-0 text-[10px] font-medium"
            >
              ورود
            </Badge>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tiny-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.45) transparent;
}
.tiny-scroll::-webkit-scrollbar {
  width: 3px;
}
.tiny-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.tiny-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 9999px;
}
</style>
