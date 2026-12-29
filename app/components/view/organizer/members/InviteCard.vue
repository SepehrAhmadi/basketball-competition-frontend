<script setup lang="ts">
import { computed } from "vue";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { OrganizerMemberInviteItem } from "~/store/organizer/members/state";

const props = withDefaults(
  defineProps<{
    invite: OrganizerMemberInviteItem;
    canManage: boolean;
    isSuspended: boolean;
    canceling?: boolean;
  }>(),
  {
    canceling: false,
  },
);

const emit = defineEmits<{
  (e: "cancel", invite: OrganizerMemberInviteItem): void;
}>();

const STATUS_META: Record<
  OrganizerMemberInviteItem["status"],
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "در انتظار پاسخ",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  ACCEPTED: {
    label: "پذیرفته‌شده",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
  REJECTED: {
    label: "ردشده",
    badgeClass: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  },
  CANCELED: {
    label: "لغوشده",
    badgeClass: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  EXPIRED: {
    label: "منقضی‌شده",
    badgeClass: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  },
};

const statusMeta = computed(() => STATUS_META[props.invite.status]);

const initial = computed(() => {
  const trimmed = props.invite.targetUser.fullName?.trim();
  return trimmed ? trimmed.charAt(0) : "ک";
});

const showCancelButton = computed(
  () => props.invite.can.cancel && props.canManage && !props.isSuspended,
);

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};
</script>

<template>
  <Card
    class="flex h-full flex-col gap-0 rounded-4xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex h-full flex-col justify-between gap-4 p-5">
      <div class="flex flex-col gap-3.5">
        <!-- Header -->
        <div class="flex items-start justify-between gap-2.5">
          <div class="flex min-w-0 items-center gap-3">
            <Avatar class="size-11 shrink-0 rounded-2xl border border-border/60">
              <AvatarImage
                v-if="invite.targetUser.avatarUrl"
                :src="invite.targetUser.avatarUrl"
                :alt="invite.targetUser.fullName"
              />
              <AvatarFallback
                class="rounded-2xl bg-primary/10 text-xs font-bold text-primary dark:bg-primary/20 dark:text-sky-300"
              >
                {{ initial }}
              </AvatarFallback>
            </Avatar>

            <div class="min-w-0">
              <h3 class="truncate text-sm font-bold text-foreground">
                {{ invite.targetUser.fullName }}
              </h3>
              <p class="mt-0.5 text-xs text-muted-foreground" dir="ltr">
                {{ invite.targetUser.phone }}
              </p>
            </div>
          </div>

          <Badge
            variant="secondary"
            class="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
            :class="statusMeta.badgeClass"
          >
            {{ statusMeta.label }}
          </Badge>
        </div>

        <!-- Roles -->
        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            v-for="(role, idx) in invite.roles"
            :key="`${role.id ?? 'snap'}-${idx}`"
            variant="outline"
            class="rounded-full border-border/80 bg-muted/30 px-2.5 py-0.5 text-[10.5px] font-medium"
          >
            {{ role.name }}
          </Badge>
        </div>

        <!-- Info Box -->
        <div class="flex flex-col gap-1.5 rounded-2xl bg-muted/40 p-3 text-[11px]">
          <div class="flex items-center justify-between gap-2 text-muted-foreground">
            <span>دعوت توسط: {{ invite.invitedBy.fullName }}</span>
            <span class="shrink-0 text-[10px]">
              {{ formatDate(invite.createdAt) }}
            </span>
          </div>

          <div
            v-if="invite.status === 'PENDING' && invite.remainingDays !== null"
            class="text-[10.5px] font-medium text-amber-700 dark:text-amber-300"
          >
            {{
              invite.remainingDays > 0
                ? `${invite.remainingDays} روز تا انقضا باقی مانده`
                : "کمتر از یک روز تا انقضا باقی مانده"
            }}
          </div>

          <p
            v-if="invite.note"
            class="border-t border-border/50 pt-1.5 text-[10.5px] leading-5 text-foreground/85"
          >
            <span class="text-muted-foreground">یادداشت: </span>
            {{ invite.note }}
          </p>

          <p
            v-if="invite.responseNote && invite.status !== 'PENDING'"
            class="border-t border-border/50 pt-1.5 text-[10.5px] leading-5"
            :class="
              invite.status === 'REJECTED'
                ? 'text-red-700 dark:text-red-300'
                : 'text-foreground/85'
            "
          >
            <span class="font-semibold">پاسخ کاربر: </span>
            {{ invite.responseNote }}
          </p>
        </div>
      </div>

      <!-- Footer -->
      <div
        v-if="showCancelButton"
        class="border-t border-border/60 pt-3"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="canceling"
          class="h-8 w-full cursor-pointer gap-1.5 rounded-full border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
          @click="emit('cancel', invite)"
        >
          <Spinner v-if="canceling" class="size-3.5" />
          <icon-close v-else class="size-3.5" aria-hidden="true" />
          <span>لغو دعوت‌نامه</span>
        </Button>
      </div>
    </CardContent>
  </Card>
</template>
