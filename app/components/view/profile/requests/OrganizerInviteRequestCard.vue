<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { OrganizerInviteRequestItem } from "~/store/request/state";

const props = withDefaults(
  defineProps<{
    request: OrganizerInviteRequestItem;
    busy?: boolean;
  }>(),
  {
    busy: false,
  },
);

const emit = defineEmits<{
  (e: "accept", request: OrganizerInviteRequestItem): void;
  (e: "reject", request: OrganizerInviteRequestItem): void;
}>();

const STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  PENDING: {
    label: "در انتظار پاسخ شما",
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

const statusLabel = computed(
  () => STATUS_META[props.request.status]?.label ?? props.request.status,
);

const statusBadgeClass = computed(
  () => STATUS_META[props.request.status]?.badgeClass ?? "",
);

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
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
  <div class="mb-2.5 h-full lg:mb-0">
    <Card class="relative z-10 h-full w-full rounded-4xl px-1 py-3.5 shadow-xs!">
      <CardContent class="flex h-full flex-col gap-2.5 px-3.5">
        <!-- Top row: Organizer avatar, title, status badge -->
        <div class="flex items-start justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2.5">
            <div
              class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 dark:border-gray-700"
              :class="request.organizer.logoUrl ? '' : 'bg-primary'"
            >
              <img
                v-if="request.organizer.logoUrl"
                :src="request.organizer.logoUrl"
                :alt="request.organizer.name"
                class="h-full w-full object-cover"
              />
              <icon-building v-else class="size-6 text-white" />
            </div>

            <div class="flex min-w-0 flex-col gap-0.5">
              <div class="flex items-center gap-1.5">
                <span class="truncate text-[12.5px] font-bold">
                  {{ request.organizer.name }}
                </span>
                <Badge
                  v-if="request.organizer.verificationBadge === 'OFFICIAL'"
                  variant="secondary"
                  class="h-4 shrink-0 rounded-full bg-emerald-100 px-1.5 text-[9px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  رسمی
                </Badge>
                <Badge
                  v-else-if="request.organizer.verificationBadge === 'VERIFIED'"
                  variant="secondary"
                  class="h-4 shrink-0 rounded-full bg-sky-100 px-1.5 text-[9px] text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                >
                  تاییدشده
                </Badge>
              </div>

              <div class="truncate text-[10.5px] text-gray-500 dark:text-gray-400">
                دعوت‌کننده:
                <strong class="font-semibold">{{
                  request.invitedBy.fullName
                }}</strong>
              </div>
            </div>
          </div>

          <span
            class="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
            :class="statusBadgeClass"
          >
            {{ statusLabel }}
          </span>
        </div>

        <!-- Body box -->
        <div
          class="flex flex-col gap-1.5 rounded-2xl bg-muted/50 px-3 py-2 text-[11px] dark:bg-muted/30"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-semibold text-foreground">
              دعوت‌نامه همکاری با برگزارکننده
            </span>
            <span
              v-if="request.createdAt"
              class="shrink-0 text-[10px] text-muted-foreground"
            >
              {{ formatDate(request.createdAt) }}
            </span>
          </div>

          <div
            v-if="request.roles.length > 0"
            class="flex flex-wrap items-center gap-1 pt-0.5"
          >
            <span class="text-[10px] text-muted-foreground">نقش‌ها:</span>
            <Badge
              v-for="(role, idx) in request.roles"
              :key="`${role.id ?? 'snap'}-${idx}`"
              variant="outline"
              class="rounded-full border-border/80 bg-card px-2 py-0.5 text-[9.5px] font-medium"
            >
              {{ role.name }}
            </Badge>
          </div>

          <div
            v-if="
              request.status === 'PENDING' && request.remainingDays !== null
            "
            class="text-[10px] font-medium text-amber-700 dark:text-amber-300"
          >
            {{
              request.remainingDays > 0
                ? `${request.remainingDays} روز تا انقضا باقی مانده`
                : "کمتر از یک روز تا انقضا باقی مانده"
            }}
          </div>

          <p
            v-if="request.note"
            class="mt-0.5 border-t border-border/50 pt-1.5 text-[10.5px] leading-5 text-gray-600 dark:text-gray-300"
          >
            <span class="text-muted-foreground">یادداشت برگزارکننده: </span>
            {{ request.note }}
          </p>

          <p
            v-if="request.responseNote && request.status !== 'PENDING'"
            class="mt-0.5 border-t border-border/50 pt-1.5 text-[10.5px] leading-5"
            :class="
              request.status === 'REJECTED'
                ? 'text-red-700 dark:text-red-300'
                : 'text-gray-600 dark:text-gray-300'
            "
          >
            <span class="font-semibold">توضیح پاسخ شما: </span>
            {{ request.responseNote }}
          </p>
        </div>

        <!-- Accept / Reject Actions -->
        <div
          v-if="request.can?.accept || request.can?.reject"
          class="flex items-center gap-2 pt-0.5"
        >
          <Button
            v-if="request.can?.accept"
            type="button"
            size="sm"
            class="h-9 flex-1 cursor-pointer rounded-xl text-[11px] dark:text-white"
            :disabled="busy"
            @click="emit('accept', request)"
          >
            <Spinner v-if="busy" class="size-3.5" />
            <template v-else>
              <icon-check class="ml-1 size-3.5" />
              پذیرش همکاری
            </template>
          </Button>
          <Button
            v-if="request.can?.reject"
            type="button"
            size="sm"
            variant="outline"
            class="h-9 flex-1 cursor-pointer rounded-xl border-red-200 text-[11px] text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
            :disabled="busy"
            @click="emit('reject', request)"
          >
            <icon-close class="ml-1 size-3.5" />
            رد کردن
          </Button>
        </div>

        <!-- Footer Link after Acceptance -->
        <div
          v-if="request.status === 'ACCEPTED'"
          class="flex items-center justify-end pt-0.5"
        >
          <NuxtLink
            to="/panel/organizer/settings"
            class="text-[10.5px] font-semibold text-primary hover:underline dark:text-blue-300"
          >
            ورود به پنل برگزارکننده
          </NuxtLink>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
