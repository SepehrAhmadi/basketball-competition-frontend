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
import type {
  LeagueTeamAdvisory,
  OrganizerEligibleTeamItem,
  OrganizerLeagueInviteItem,
  OrganizerLeagueTeamItem,
} from "~/store/organizer/league-teams/state";

export type TeamActionConfirmType = "add" | "remove" | "cancelInvite";

export type TeamActionConfirmTarget =
  | OrganizerEligibleTeamItem
  | OrganizerLeagueTeamItem
  | OrganizerLeagueInviteItem
  | null;

const props = withDefaults(
  defineProps<{
    open: boolean;
    type: TeamActionConfirmType;
    target: TeamActionConfirmTarget;
    submitting?: boolean;
  }>(),
  {
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm", note?: string): void;
}>();

const inviteNote = ref("");
const MAX_NOTE_LENGTH = 500;

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      inviteNote.value = "";
    }
  },
);

const isManagedByCaller = computed(() => {
  if (props.type !== "add" || !props.target) return false;
  return Boolean((props.target as OrganizerEligibleTeamItem).isManagedByCaller);
});

const targetIssues = computed<LeagueTeamAdvisory[]>(() => {
  if (props.type !== "add" || !props.target) return [];
  return (props.target as OrganizerEligibleTeamItem).issues ?? [];
});

const teamName = computed(() => props.target?.team?.name ?? "—");

const dialogTitle = computed(() => {
  if (props.type === "remove") return "حذف تیم از لیگ";
  if (props.type === "cancelInvite") return "لغو دعوت‌نامه";
  return isManagedByCaller.value
    ? "افزودن مستقیم تیم به لیگ"
    : "ارسال دعوت‌نامه حضور در لیگ";
});

const dialogDescription = computed(() => {
  if (props.type === "remove") {
    return `آیا از حذف تیم «${teamName.value}» از این دوره لیگ مطمئن هستید؟`;
  }
  if (props.type === "cancelInvite") {
    return `آیا از لغو دعوت‌نامه ارسال‌شده برای تیم «${teamName.value}» مطمئن هستید؟`;
  }
  return isManagedByCaller.value
    ? `چون شما مدیر باشگاه این تیم هستید، تیم «${teamName.value}» بدون نیاز به دعوت‌نامه مستقیماً در لیگ ثبت می‌شود.`
    : `دعوت‌نامه حضور در این دوره لیگ برای مدیران باشگاه تیم «${teamName.value}» ارسال خواهد شد و پس از تایید آن‌ها ثبت می‌شود.`;
});

const confirmLabel = computed(() => {
  if (props.type === "remove") return "بله، حذف شود";
  if (props.type === "cancelInvite") return "لغو دعوت‌نامه";
  return isManagedByCaller.value ? "افزودن مستقیم" : "ارسال دعوت‌نامه";
});

const confirmButtonClass = computed(() =>
  props.type === "add"
    ? "cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
    : "cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90",
);

const showNoteField = computed(
  () => props.type === "add" && !isManagedByCaller.value,
);

const handleConfirm = () => {
  if (props.submitting) return;
  const trimmed = inviteNote.value.trim();
  emit("confirm", showNoteField.value && trimmed ? trimmed : undefined);
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent
      dir="rtl"
      class="rounded-3xl sm:max-w-md"
    >
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          {{ dialogTitle }}
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-6 text-muted-foreground">
          {{ dialogDescription }}
        </DialogDescription>
      </DialogHeader>

      <!-- Advisories notice inside add/invite dialog -->
      <div
        v-if="type === 'add' && targetIssues.length > 0"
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

      <!-- Optional invite note textarea -->
      <div v-if="showNoteField" class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <Label for="invite-note-textarea" class="text-xs font-medium">
            یادداشت برای مدیر باشگاه (اختیاری)
          </Label>
          <span class="text-[10.5px] text-muted-foreground">
            {{ inviteNote.length }} / {{ MAX_NOTE_LENGTH }}
          </span>
        </div>
        <Textarea
          id="invite-note-textarea"
          v-model="inviteNote"
          :maxlength="MAX_NOTE_LENGTH"
          rows="3"
          placeholder="مثلاً: خوشحال می‌شویم تیم شما در این دوره حضور داشته باشد."
          class="resize-none rounded-2xl text-xs leading-6"
          :disabled="submitting"
        />
      </div>

      <DialogFooter class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end">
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
            <icon-check v-if="type === 'add'" class="size-3.5" aria-hidden="true" />
            <icon-close
              v-else-if="type === 'cancelInvite'"
              class="size-3.5"
              aria-hidden="true"
            />
            <icon-trash v-else class="size-3.5" aria-hidden="true" />
          </template>
          <span>{{ confirmLabel }}</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
