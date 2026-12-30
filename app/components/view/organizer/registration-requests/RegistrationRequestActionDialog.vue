<script setup lang="ts">
import { computed, ref, watch } from "vue";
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
import type { OrganizerRegistrationRequestItem } from "~/store/organizer/registration-requests/state";

export type RegistrationRequestActionType = "approve" | "reject" | "cancel";

const props = withDefaults(
  defineProps<{
    open: boolean;
    type: RegistrationRequestActionType;
    target: OrganizerRegistrationRequestItem | null;
    submitting?: boolean;
  }>(),
  {
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm", responseNote?: string): void;
}>();

const responseNote = ref("");
const MAX_NOTE_LENGTH = 500;

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      responseNote.value = "";
    }
  },
);

const teamName = computed(() => props.target?.team?.name ?? "—");
const seriesName = computed(() => props.target?.edition?.series?.name ?? "—");
const targetIssues = computed(() => props.target?.issues ?? []);

const dialogTitle = computed(() => {
  if (props.type === "approve") return "تایید درخواست ثبت‌نام";
  if (props.type === "reject") return "رد درخواست ثبت‌نام";
  return "لغو دعوت‌نامه لیگ";
});

const dialogDescription = computed(() => {
  if (props.type === "approve") {
    return `آیا از تایید ثبت‌نام تیم «${teamName.value}» در دوره «${seriesName.value}» مطمئن هستید؟`;
  }
  if (props.type === "reject") {
    return `آیا از رد درخواست تیم «${teamName.value}» در دوره «${seriesName.value}» مطمئن هستید؟`;
  }
  return `آیا از لغو دعوت‌نامه ارسال‌شده برای تیم «${teamName.value}» در دوره «${seriesName.value}» مطمئن هستید؟`;
});

const confirmLabel = computed(() => {
  if (props.type === "approve") return "تایید نهایی";
  if (props.type === "reject") return "ثبت رد درخواست";
  return "لغو دعوت‌نامه";
});

const confirmButtonClass = computed(() =>
  props.type === "approve"
    ? "cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
    : "cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90",
);

const handleConfirm = () => {
  if (props.submitting) return;
  const trimmed = responseNote.value.trim();
  emit("confirm", props.type === "reject" && trimmed ? trimmed : undefined);
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          {{ dialogTitle }}
        </DialogTitle>
        <DialogDescription
          class="pt-1 text-xs leading-6 text-muted-foreground"
        >
          {{ dialogDescription }}
        </DialogDescription>
      </DialogHeader>

      <!-- Advisories box for approve action -->
      <div
        v-if="type === 'approve' && targetIssues.length > 0"
        class="flex flex-col gap-1.5 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-3 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <div
          v-for="(issue, i) in targetIssues"
          :key="`${issue.code}-${i}`"
          class="flex items-start gap-2 text-[11.5px] leading-5 text-amber-900 dark:text-amber-200"
        >
          <span
            class="mt-1.5 size-2 shrink-0 rounded-full bg-amber-500"
            aria-hidden="true"
          />
          <span>{{ issue.message }}</span>
        </div>
      </div>

      <!-- Optional reject reason textarea -->
      <div v-if="type === 'reject'" class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <Label for="reject-reason-textarea" class="text-xs font-medium">
            دلیل رد درخواست (اختیاری)
          </Label>
          <span class="text-[10.5px] text-muted-foreground">
            {{ responseNote.length }} / {{ MAX_NOTE_LENGTH }}
          </span>
        </div>
        <Textarea
          id="reject-reason-textarea"
          v-model="responseNote"
          :maxlength="MAX_NOTE_LENGTH"
          rows="3"
          placeholder="مثال: رده سنی بازیکنان تیم با این دوره مطابقت ندارد."
          class="resize-none rounded-2xl text-xs leading-6"
          :disabled="submitting"
        />
      </div>

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="submitting"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>

        <Button
          type="button"
          size="sm"
          :disabled="submitting"
          :class="confirmButtonClass"
          @click="handleConfirm"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <template v-else>
            <icon-check
              v-if="type === 'approve'"
              class="size-3.5"
              aria-hidden="true"
            />
            <icon-close v-else class="size-3.5" aria-hidden="true" />
          </template>
          <span>{{ confirmLabel }}</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
