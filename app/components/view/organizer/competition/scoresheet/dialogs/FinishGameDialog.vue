<script setup lang="ts">
import { ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { OrganizerGameItem } from "~/store/organizer/games/state";

const MAX_NOTE_LENGTH = 500;

const props = withDefaults(
  defineProps<{
    open: boolean;
    game: OrganizerGameItem | null;
    hasLineupWarning: boolean;
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm", resultNote: string | null): void;
}>();

const note = ref("");

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      note.value = (props.game?.resultNote ?? "").slice(0, MAX_NOTE_LENGTH);
    }
  },
);
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          پایان مسابقه و ثبت نتیجه
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-5 text-muted-foreground">
          پس از تایید، بازی به وضعیت تمام‌شده منتقل شده و نتیجه نهایی ثبت
          می‌شود.
        </DialogDescription>
      </DialogHeader>

      <div v-if="game" class="flex flex-col gap-4 py-1">
        <!-- Scoreboard Summary -->
        <div
          class="flex items-center justify-center gap-3 rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-sm font-bold text-foreground"
        >
          <span class="min-w-0 truncate">{{ game.homeTeam.team.name }}</span>
          <span
            class="shrink-0 rounded-xl border border-border/70 bg-card px-3 py-1 text-base font-extrabold tabular-nums"
          >
            {{ game.homeScore ?? 0 }} : {{ game.awayScore ?? 0 }}
          </span>
          <span class="min-w-0 truncate">{{ game.awayTeam.team.name }}</span>
        </div>

        <!-- Lineup Incomplete Warning -->
        <Alert
          v-if="hasLineupWarning"
          class="rounded-2xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <AlertDescription class="text-xs leading-5">
            ترکیب ۵ نفره‌ی یکی از تیم‌ها کامل نیست (پایان بازی همچنان مجاز است).
          </AlertDescription>
        </Alert>

        <!-- Result Note -->
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <Label for="finish-game-note" class="text-xs font-medium">
              یادداشت نتیجه (اختیاری)
            </Label>
            <span class="text-[10.5px] text-muted-foreground tabular-nums">
              {{ note.length }} / {{ MAX_NOTE_LENGTH }}
            </span>
          </div>
          <Textarea
            id="finish-game-note"
            v-model="note"
            rows="2"
            :maxlength="MAX_NOTE_LENGTH"
            :disabled="loading"
            placeholder="یادداشت اختیاری نتیجه..."
            class="resize-none rounded-2xl text-xs leading-6"
          />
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
          :disabled="loading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
          @click="emit('confirm', note.trim() || null)"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-check-circle v-else class="size-3.5" aria-hidden="true" />
          <span>تایید و پایان بازی</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
