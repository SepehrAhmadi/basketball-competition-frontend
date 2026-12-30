<script setup lang="ts">
import { ref, watch } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { ScoresheetPlayerRow } from "~/store/organizer/scoresheet/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    teamName: string;
    roster: ScoresheetPlayerRow[];
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", memberIds: number[]): void;
}>();

const selectedIds = ref<number[]>([]);

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    const onCourt = props.roster
      .filter((r) => r.isOnCourt)
      .map((r) => r.leagueTeamMemberId);
    selectedIds.value =
      onCourt.length > 0
        ? onCourt.slice(0, 5)
        : props.roster.slice(0, 5).map((r) => r.leagueTeamMemberId);
  },
);

const isSelected = (id: number) => selectedIds.value.includes(id);

const toggle = (id: number) => {
  if (isSelected(id)) {
    selectedIds.value = selectedIds.value.filter((x) => x !== id);
  } else if (selectedIds.value.length < 5) {
    selectedIds.value = [...selectedIds.value, id];
  }
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          انتخاب ۵ نفر داخل زمین — {{ teamName }}
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-5 text-muted-foreground">
          ۱ تا ۵ بازیکن شروع‌کننده را از لیست زیر انتخاب کنید.
        </DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-3 py-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs text-muted-foreground">
            ترکیب فعال تیم
          </span>
          <Badge
            variant="outline"
            class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums"
            :class="
              selectedIds.length === 5
                ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-border/70 bg-muted/50 text-foreground'
            "
          >
            {{ selectedIds.length }} / 5 انتخاب‌شده
          </Badge>
        </div>

        <div
          v-if="roster.length === 0"
          class="py-8 text-center text-xs text-muted-foreground"
        >
          بازیکنی در راستر این تیم ثبت نشده است.
        </div>

        <div
          v-else
          class="flex max-h-[55vh] flex-col gap-2 overflow-y-auto pl-1"
        >
          <button
            v-for="p in roster"
            :key="p.leagueTeamMemberId"
            type="button"
            :disabled="
              loading || (!isSelected(p.leagueTeamMemberId) && selectedIds.length >= 5)
            "
            class="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-2.5 text-right transition-all disabled:cursor-not-allowed disabled:opacity-50"
            :class="
              isSelected(p.leagueTeamMemberId)
                ? 'border-emerald-500/70 bg-emerald-50/70 dark:border-emerald-500/60 dark:bg-emerald-950/30'
                : 'border-border/70 bg-muted/25 hover:bg-muted/50'
            "
            @click="toggle(p.leagueTeamMemberId)"
          >
            <div class="flex min-w-0 items-center gap-2.5">
              <span
                class="flex h-8 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-extrabold text-foreground tabular-nums"
              >
                {{ p.jerseyNumber ?? "—" }}
              </span>
              <span class="truncate text-xs font-semibold text-foreground">
                {{ p.fullName }}
              </span>
            </div>

            <span
              class="flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors"
              :class="
                isSelected(p.leagueTeamMemberId)
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-border/70 bg-card text-muted-foreground'
              "
            >
              <icon-check
                v-if="isSelected(p.leagueTeamMemberId)"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-plus v-else class="size-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="loading"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="button"
          size="sm"
          :disabled="
            loading || selectedIds.length === 0 || selectedIds.length > 5
          "
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
          @click="emit('submit', selectedIds)"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-check v-else class="size-3.5" aria-hidden="true" />
          <span>ثبت ترکیب</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
