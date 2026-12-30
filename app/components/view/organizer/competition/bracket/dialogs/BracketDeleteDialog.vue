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
import { Spinner } from "@/components/ui/spinner";

withDefaults(
  defineProps<{
    open: boolean;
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
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          حذف براکت
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-6 text-muted-foreground">
          آیا از حذف کامل براکت مطمئن هستید؟ تمام سری‌ها و بازی‌های شروع‌نشده‌ی
          براکت حذف می‌شوند و امکان ویرایش مرحله‌ی گروهی دوباره باز خواهد شد.
        </DialogDescription>
      </DialogHeader>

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
          class="cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90 disabled:cursor-not-allowed"
          @click="emit('confirm')"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-trash v-else class="size-3.5" aria-hidden="true" />
          <span>حذف براکت</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
