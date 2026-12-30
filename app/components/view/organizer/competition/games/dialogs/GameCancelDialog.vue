<script setup lang="ts">
import { ref, watch } from "vue";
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

const MAX_REASON_LENGTH = 5000;

const props = withDefaults(
  defineProps<{
    open: boolean;
    target: OrganizerGameItem | null;
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", reason: string): void;
}>();

const reason = ref("");

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) reason.value = "";
  },
);
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          لغو بازی
        </DialogTitle>
        <DialogDescription
          v-if="target"
          class="pt-1 text-xs leading-6 text-muted-foreground"
        >
          لغو بازی «{{ target.homeTeam.team.name }} —
          {{ target.awayTeam.team.name }}»
        </DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-1.5 py-1">
        <div class="flex items-center justify-between">
          <Label for="game-cancel-reason" class="text-xs font-medium">
            دلیل لغو (اختیاری)
          </Label>
          <span class="text-[10.5px] text-muted-foreground">
            {{ reason.length }} / {{ MAX_REASON_LENGTH }}
          </span>
        </div>
        <Textarea
          id="game-cancel-reason"
          v-model="reason"
          rows="3"
          :maxlength="MAX_REASON_LENGTH"
          :disabled="loading"
          placeholder="مثال: عدم آمادگی سالن در تاریخ اعلام‌شده"
          class="resize-none rounded-2xl text-xs leading-6"
        />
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
          class="cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90"
          @click="emit('submit', reason)"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-close v-else class="size-3.5" aria-hidden="true" />
          <span>تأیید لغو</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
