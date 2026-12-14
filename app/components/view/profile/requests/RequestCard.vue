<template>
  <div class="mb-2.5">
    <Card class="relative z-10 w-full shadow-xs! rounded-4xl py-3.5 px-1">
      <CardContent class="px-3.5 flex flex-col gap-2.5">
        <!-- Top row: Team avatar, title, status badge -->
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="shrink-0 w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 overflow-hidden"
              :class="request.team?.logoUrl ? '' : 'bg-primary'"
            >
              <img
                v-if="request.team?.logoUrl"
                :src="request.team.logoUrl"
                alt="لوگوی تیم"
                class="w-full h-full object-cover"
              />
              <img
                v-else
                :src="defaultTeamLogo"
                alt="لوگوی تیم"
                class="w-full h-full object-cover p-1.5"
              />
            </div>

            <div class="min-w-0 flex flex-col gap-0.5">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-[12.5px] font-bold truncate">
                  {{ request.team?.name }}
                </span>
                <template
                  v-if="
                    request.status === 'PENDING' &&
                    request.remainingDays !== null
                  "
                >
                  <span class="text-muted-foreground text-[10px]">|</span>
                  <span
                    class="text-[10px] font-medium text-amber-700 dark:text-amber-300 shrink-0"
                  >
                    {{
                      request.remainingDays === 0
                        ? "امروز منقضی می‌شود"
                        : `${request.remainingDays} روز باقی‌مانده`
                    }}
                  </span>
                </template>
              </div>
              <div
                class="text-[10.5px] text-gray-600 dark:text-gray-400 truncate"
              >
                {{ request.organization?.name }}
                <span v-if="request.team?.ageCategory?.name">
                  · {{ request.team.ageCategory.name }}
                </span>
              </div>
              <div class="text-[10px] text-gray-500 dark:text-gray-400">
                فصل: {{ request.season?.name }}
              </div>
            </div>
          </div>

          <div class="flex flex-col items-end gap-1 shrink-0">
            <span
              class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
              :class="statusBadgeClass"
            >
              {{ statusLabel }}
            </span>
          </div>
        </div>

        <!-- Role, jersey, and people info -->
        <div
          class="rounded-2xl bg-muted/50 dark:bg-muted/30 px-3 py-2 flex flex-col gap-1.5 text-[11px]"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center rounded-md bg-primary/10 text-primary dark:bg-blue-500/20 dark:text-blue-200 px-2 py-0.5 text-[10px] font-semibold"
            >
              {{ roleLabel }}
            </span>
            <span
              v-if="request.role === 'PLAYER' && request.jerseyNumber !== null"
              class="inline-flex items-center rounded-md bg-background border border-border/70 dark:bg-white/10 dark:border-white/15 dark:text-gray-200 px-2 py-0.5 text-[10px] font-medium"
            >
              شماره پیراهن پیشنهادی: {{ request.jerseyNumber }}
            </span>
          </div>

          <div
            v-if="mode === 'incoming'"
            class="flex items-center justify-between gap-2 text-gray-700 dark:text-gray-300"
          >
            <span>
              دعوت توسط:
              <strong class="font-semibold">{{
                request.requestedBy?.fullName
              }}</strong>
              <span
                v-if="requesterRoleLabel"
                class="text-[10px] text-muted-foreground mr-1"
              >
                ({{ requesterRoleLabel }})
              </span>
            </span>
            <span class="text-[9.5px] text-muted-foreground shrink-0">
              {{ formatDate(request.createdAt) }}
            </span>
          </div>

          <template v-else>
            <div
              class="flex items-center justify-between gap-2 text-gray-700 dark:text-gray-300"
            >
              <span>
                گیرنده:
                <strong class="font-semibold">{{
                  request.targetUser?.fullName
                }}</strong>
                <span
                  v-if="request.targetUser?.phone"
                  dir="ltr"
                  class="text-[10px] text-muted-foreground mr-1"
                >
                  ({{ request.targetUser.phone }})
                </span>
              </span>
              <span class="text-[9.5px] text-muted-foreground shrink-0">
                {{ formatDate(request.createdAt) }}
              </span>
            </div>
            <div class="text-[10.5px] text-muted-foreground">
              ارسال توسط: {{ request.requestedBy?.fullName }}
              <span v-if="requesterRoleLabel">({{ requesterRoleLabel }})</span>
            </div>
          </template>
        </div>

        <!-- Optional notes -->
        <div
          v-if="request.note"
          class="rounded-2xl bg-muted/50 dark:bg-muted/30 px-3 py-2 text-[11px] text-gray-700 dark:text-gray-300"
        >
          <span class="text-muted-foreground text-[10px]">پیام دعوت: </span>
          {{ request.note }}
        </div>

        <div
          v-if="request.responseNote"
          class="text-[11px] text-red-700 dark:text-red-300 bg-red-50/70 dark:bg-red-950/30 border border-red-200/70 dark:border-red-900/50 rounded-xl px-3 py-1.5"
        >
          <span class="text-[10px] opacity-80">توضیح پاسخ: </span>
          {{ request.responseNote }}
        </div>

        <!-- Actions -->
        <div
          v-if="
            (mode === 'incoming' && (request.can?.accept || request.can?.reject)) ||
            (mode === 'sent' && request.can?.cancel)
          "
          class="flex items-center gap-2 pt-0.5"
        >
          <template v-if="mode === 'incoming'">
            <Button
              v-if="request.can?.accept"
              type="button"
              size="sm"
              class="flex-1 h-9 rounded-xl text-[11px] dark:text-white cursor-pointer"
              :disabled="busy"
              @click="emit('accept', request)"
            >
              <Spinner v-if="busy" class="size-3.5" />
              <template v-else>
                <icon-check class="size-3.5 ml-1" />
                پذیرفتن
              </template>
            </Button>
            <Button
              v-if="request.can?.reject"
              type="button"
              size="sm"
              variant="outline"
              class="flex-1 h-9 rounded-xl text-[11px] border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              :disabled="busy"
              @click="emit('reject', request)"
            >
              <icon-close class="size-3.5 ml-1" />
              رد کردن
            </Button>
          </template>

          <Button
            v-if="mode === 'sent' && request.can?.cancel"
            type="button"
            size="sm"
            variant="outline"
            class="w-full h-9 rounded-xl text-[11px] border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            :disabled="busy"
            @click="emit('cancel', request)"
          >
            <Spinner v-if="busy" class="size-3.5" />
            <template v-else>
              <icon-close class="size-3.5 ml-1" />
              لغو درخواست
            </template>
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Non-blocking multi-team advisory strip for incoming player requests -->
    <div
      v-if="mode === 'incoming' && primaryAdvisory"
      class="mx-4 -mt-3.5 pt-4.5 pb-1.5 px-3.5 rounded-b-2xl border border-t-0 border-amber-200/80 bg-amber-50/95 dark:border-amber-800/60 dark:bg-amber-950/45 flex items-center gap-1.5"
    >
      <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
      <span
        class="text-[9px] leading-tight text-amber-800 dark:text-amber-200"
      >
        {{ advisoryText }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import defaultTeamLogo from "~/assets/img/icon/team.png";
import type { MembershipRequestItem } from "~/store/request/state";

const props = defineProps<{
  request: MembershipRequestItem;
  mode: "incoming" | "sent";
  busy?: boolean;
}>();

const emit = defineEmits<{
  (e: "accept", request: MembershipRequestItem): void;
  (e: "reject", request: MembershipRequestItem): void;
  (e: "cancel", request: MembershipRequestItem): void;
}>();

const STATUS_META: Record<string, { label: string; badgeClass: string }> = {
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

const statusLabel = computed(
  () => STATUS_META[props.request.status]?.label ?? props.request.status,
);

const statusBadgeClass = computed(
  () => STATUS_META[props.request.status]?.badgeClass ?? "",
);

const roleLabel = computed(() => {
  if (props.request.role === "PLAYER") return "بازیکن";
  return props.request.isHeadCoach ? "سرمربی" : "مربی";
});

const requesterRoleLabel = computed(() => {
  switch (props.request.requestedBy?.role) {
    case "MANAGER":
      return "مدیر سازمان";
    case "HEAD_COACH":
      return "سرمربی";
    case "COACH":
      return "مربی";
    default:
      return "";
  }
});

const primaryAdvisory = computed(() => props.request.advisories?.[0] ?? null);

const advisoryText = computed(() => {
  if (!primaryAdvisory.value) return "";
  const teams = props.request.otherSeasonTeams?.map((t) => t.name).join("، ");
  return teams
    ? `شما در این فصل عضو «${teams}» هم هستید؛ در هر دوره لیگ فقط ثبت در یک تیم مجاز است.`
    : primaryAdvisory.value.message;
});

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
