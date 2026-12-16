<template>
  <div class="mb-2.5">
    <Card class="relative z-10 w-full shadow-xs! rounded-4xl py-3.5 px-1">
      <CardContent class="px-3.5 flex flex-col gap-2.5">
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

        <!-- Body box: Type badge, issues, notes -->
        <div
          class="rounded-2xl bg-muted/50 dark:bg-muted/30 px-3 py-2 flex flex-col gap-1.5 text-[11px]"
        >
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              class="inline-flex items-center rounded-md bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200 px-2 py-0.5 text-[10px] font-semibold"
            >
              ثبت‌نام لیگ
            </span>
            <AdvisoryChip
              v-for="issue in request.issues ?? []"
              :key="issue.code"
              :advisory="issue"
            />
          </div>

          <div
            v-if="request.requestedBy?.fullName"
            class="flex items-center justify-between gap-2 text-gray-700 dark:text-gray-300"
          >
            <span>
              ارسال توسط:
              <strong class="font-semibold">{{
                request.requestedBy.fullName
              }}</strong>
            </span>
            <span class="text-[10px] text-muted-foreground">
              {{ formatDate(request.createdAt) }}
            </span>
          </div>

          <p
            v-if="request.note"
            class="text-[10.5px] text-gray-600 dark:text-gray-300 leading-5 border-t border-border/50 pt-1.5 mt-0.5"
          >
            <span class="text-muted-foreground">یادداشت شما: </span>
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
            <span class="font-semibold">پاسخ ادمین: </span>
            {{ request.responseNote }}
          </p>
        </div>

        <!-- Actions -->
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
            v-if="request.can?.cancel"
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

const props = defineProps<{
  request: LeagueRegistrationRequestItem;
  busy?: boolean;
}>();

const emit = defineEmits<{
  (e: "cancel", request: LeagueRegistrationRequestItem): void;
}>();

const STATUS_META: Record<string, { label: string; badgeClass: string }> = {
  PENDING: {
    label: "در انتظار بررسی",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  APPROVED: {
    label: "تاییدشده",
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
