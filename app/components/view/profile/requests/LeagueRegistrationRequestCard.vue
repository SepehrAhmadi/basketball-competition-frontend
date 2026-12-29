<template>
  <div class="mb-2.5 h-full lg:mb-0">
    <Card class="relative z-10 h-full w-full shadow-xs! rounded-4xl py-3.5 px-1">
      <CardContent class="flex h-full flex-col gap-2.5 px-3.5">
        <!-- Top row: Series avatar, title, status badge -->
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="shrink-0 w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 overflow-hidden flex items-center justify-center"
              :class="request.edition?.series?.logoUrl ? '' : 'bg-primary'"
            >
              <img
                v-if="request.edition?.series?.logoUrl"
                :src="request.edition.series.logoUrl"
                alt="لوگوی لیگ"
                class="w-full h-full object-cover"
              />
              <icon-cup v-else class="size-6 text-white" />
            </div>

            <div class="min-w-0 flex flex-col gap-0.5">
              <div class="text-[12.5px] font-bold truncate">
                {{ request.edition?.series?.name ?? "دوره لیگ" }}
              </div>
              <div class="text-[10.5px] text-gray-600 dark:text-gray-400 truncate">
                فصل {{ request.edition?.season?.name ?? "—" }}
                <span v-if="request.edition?.ageCategory?.name || request.edition?.series?.ageCategory?.name">
                  ·
                  {{
                    request.edition?.ageCategory?.name ??
                    request.edition?.series?.ageCategory?.name
                  }}
                </span>
              </div>
              <div class="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                تیم: <strong class="font-semibold">{{ request.team?.name ?? "—" }}</strong>
                <span v-if="request.organization?.name">
                  ({{ request.organization.name }})
                </span>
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

        <!-- Body box: Title & date, warning texts, notes -->
        <div
          class="rounded-2xl bg-muted/50 dark:bg-muted/30 px-3 py-2 flex flex-col gap-1.5 text-[11px]"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-semibold text-foreground">
              {{ isInvite ? "دعوت شرکت در لیگ" : "ثبت‌نام لیگ" }}
            </span>

            <span
              v-if="request.createdAt"
              class="text-[10px] text-muted-foreground shrink-0"
            >
              {{ formatDate(request.createdAt) }}
            </span>
          </div>

          <div
            v-if="(request.issues?.length ?? 0) > 0"
            class="flex flex-col gap-1"
          >
            <div
              v-for="(issue, idx) in request.issues"
              :key="`${issue.code}-${idx}`"
              class="flex items-start gap-1.5 text-[9.5px] leading-4 text-amber-700 dark:text-amber-300"
            >
              <span
                class="mt-1.5 size-1 rounded-full shrink-0"
                :class="
                  issue.severity === 'BLOCKER' ? 'bg-red-500' : 'bg-amber-500'
                "
              />
              <span>{{ issue.message }}</span>
            </div>
          </div>

          <p
            v-if="request.note"
            class="text-[10.5px] text-gray-600 dark:text-gray-300 leading-5 border-t border-border/50 pt-1.5 mt-0.5"
          >
            <span class="text-muted-foreground">
              {{ isInvite ? "یادداشت برگزارکننده: " : "یادداشت شما: " }}
            </span>
            {{ request.note }}
          </p>

          <p
            v-if="request.responseNote && request.status !== 'PENDING'"
            class="text-[10.5px] leading-5 border-t border-border/50 pt-1.5 mt-0.5"
            :class="
              request.status === 'REJECTED'
                ? 'text-red-700 dark:text-red-300'
                : 'text-gray-600 dark:text-gray-300'
            "
          >
            <span class="font-semibold">
              {{ isInvite ? "توضیح پاسخ شما: " : "پاسخ ادمین: " }}
            </span>
            {{ request.responseNote }}
          </p>
        </div>

        <!-- Accept Lock Advisory (when invite cannot currently be accepted) -->
        <div
          v-if="mode === 'incoming' && request.status === 'PENDING' && request.acceptLock"
          class="rounded-xl border border-amber-300/70 bg-amber-50/90 dark:border-amber-700/50 dark:bg-amber-950/35 px-3 py-1.5 flex items-center gap-1.5 text-[10px] text-amber-800 dark:text-amber-200"
        >
          <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
          <span>{{ request.acceptLock.message }}</span>
        </div>

        <!-- Incoming actions: Accept & Reject -->
        <div
          v-if="mode === 'incoming' && (request.can?.accept || request.can?.reject)"
          class="flex items-center gap-2 pt-0.5"
        >
          <Button
            v-if="request.can?.accept"
            type="button"
            size="sm"
            class="flex-1 h-9 rounded-xl text-[11px] dark:text-white cursor-pointer"
            :disabled="busy || Boolean(request.acceptLock)"
            @click="emit('accept', request)"
          >
            <Spinner v-if="busy" class="size-3.5" />
            <template v-else>
              <icon-check class="size-3.5 ml-1" />
              پذیرش و ثبت تیم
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
        </div>

        <!-- Footer link & sent cancel button -->
        <div class="flex items-center justify-between gap-2 pt-0.5">
          <NuxtLink
            v-if="request.edition?.series?.id"
            :to="{
              path: `/competitions/${request.edition.series.id}`,
              query: { editionId: String(request.edition.id) },
            }"
            class="text-[10.5px] font-semibold text-primary dark:text-blue-300 hover:underline"
          >
            مشاهده صفحه دوره
          </NuxtLink>
          <span v-else />

          <Button
            v-if="mode !== 'incoming' && request.can?.cancel"
            type="button"
            variant="outline"
            size="sm"
            class="h-8 text-[11px] rounded-xl border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30 cursor-pointer"
            :disabled="busy"
            @click="emit('cancel', request)"
          >
            <Spinner v-if="busy" class="size-3.5" />
            <span v-else>لغو درخواست</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import type { LeagueRegistrationRequestItem } from "~/store/request/state";

const props = withDefaults(
  defineProps<{
    request: LeagueRegistrationRequestItem;
    mode?: "incoming" | "sent";
    busy?: boolean;
  }>(),
  {
    mode: "sent",
    busy: false,
  },
);

const emit = defineEmits<{
  (e: "accept", request: LeagueRegistrationRequestItem): void;
  (e: "reject", request: LeagueRegistrationRequestItem): void;
  (e: "cancel", request: LeagueRegistrationRequestItem): void;
}>();

const isInvite = computed(
  () =>
    props.request.direction === "ORGANIZER_INVITE" || props.mode === "incoming",
);

const STATUS_META: Record<string, { label: string; inviteLabel: string; badgeClass: string }> = {
  PENDING: {
    label: "در انتظار بررسی",
    inviteLabel: "در انتظار پاسخ شما",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  APPROVED: {
    label: "تاییدشده",
    inviteLabel: "پذیرفته‌شده",
    badgeClass:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
  REJECTED: {
    label: "ردشده",
    inviteLabel: "ردشده",
    badgeClass: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  },
  CANCELED: {
    label: "لغوشده",
    inviteLabel: "لغوشده",
    badgeClass: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  EXPIRED: {
    label: "منقضی‌شده",
    inviteLabel: "منقضی‌شده",
    badgeClass: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  },
};

const statusLabel = computed(() => {
  const meta = STATUS_META[props.request.status];
  if (!meta) return props.request.status;
  return isInvite.value ? meta.inviteLabel : meta.label;
});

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
