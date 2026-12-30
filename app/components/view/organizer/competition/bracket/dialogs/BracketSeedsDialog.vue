<script setup lang="ts">
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BracketSeedItem } from "~/store/organizer/brackets/state";
import BracketSeedsTable from "../BracketSeedsTable.vue";

defineProps<{
  open: boolean;
  seeds: BracketSeedItem[];
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
}>();
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-2xl">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          فهرست سیدبندی تیم‌ها
        </DialogTitle>
        <DialogDescription class="text-xs text-muted-foreground">
          ترتیب سیدبندی تیم‌های حاضر در جدول حذفی و وضعیت استراحت (Bye) آن‌ها.
        </DialogDescription>
      </DialogHeader>

      <div class="max-h-[65vh] overflow-y-auto py-1">
        <BracketSeedsTable :items="seeds" mode="live" />
      </div>

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          بستن
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
