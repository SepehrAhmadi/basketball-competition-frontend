<script setup lang="ts">
import { computed } from "vue";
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
import type { GameConfirmType } from "~/composables/organizer/competition/types";
import type { OrganizerGameItem } from "~/store/organizer/games/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    type: GameConfirmType;
    target: OrganizerGameItem | null;
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm"): void;
}>();

const COPY: Record<GameConfirmType, { title: string; text: string; btn: string }> = {
  start: {
    title: "شروع بازی",
    text: "بازی در وضعیت «در حال برگزاری» قرار می‌گیرد.",
    btn: "شروع بازی",
  },
  clear: {
    title: "پاک کردن نتیجه",
    text: "نتیجه‌ی بازی پاک می‌شود و بازی به حالت برنامه‌ریزی‌شده برمی‌گردد.",
    btn: "پاک کردن",
  },
  delete: {
    title: "حذف بازی",
    text: "آیا از حذف این بازی مطمئن هستید؟ این عمل قابل بازگشت نیست.",
    btn: "حذف بازی",
  },
};

const currentCopy = computed(() => COPY[props.type]);

const confirmButtonClass = computed(() =>
  props.type === "start"
    ? "cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
    : "cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90",
);
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          {{ currentCopy.title }}
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-6 text-muted-foreground">
          {{ currentCopy.text }}
        </DialogDescription>
      </DialogHeader>

      <div
        v-if="target"
        class="rounded-2xl border border-border/70 bg-muted/40 px-3.5 py-2.5 text-center text-xs font-semibold text-foreground"
      >
        {{ target.homeTeam.team.name }} — {{ target.awayTeam.team.name }}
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
          :class="confirmButtonClass"
          @click="emit('confirm')"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <template v-else>
            <icon-trash
              v-if="type === 'delete'"
              class="size-3.5"
              aria-hidden="true"
            />
            <icon-check v-else class="size-3.5" aria-hidden="true" />
          </template>
          <span>{{ currentCopy.btn }}</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
