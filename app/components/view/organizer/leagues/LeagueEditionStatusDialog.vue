<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type {
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    loading: boolean;
    submitting: boolean;
    edition: OrganizerLeagueEditionItem | null;
    statusLabels: Record<string, string>;
  }>(),
  {
    loading: false,
    submitting: false,
    edition: null,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm", status: LeagueEditionStatus): void;
}>();

const selectedStatus = ref<LeagueEditionStatus | null>(null);

watch(
  () => [props.open, props.edition?.id] as const,
  ([isOpen]) => {
    if (isOpen) {
      selectedStatus.value = null;
    }
  },
);

const statusOptions = computed(() => props.edition?.statusOptions ?? []);

const labelFor = (status: LeagueEditionStatus) => {
  if (props.statusLabels[status]) return props.statusLabels[status];
  switch (status) {
    case "ACTIVE":
      return "در جریان";
    case "REGISTRATION":
      return "در حال ثبت‌نام";
    case "FINISHED":
      return "تمام‌شده";
    default:
      return "غیرفعال";
  }
};

const canConfirm = computed(
  () =>
    Boolean(props.edition) &&
    Boolean(selectedStatus.value) &&
    selectedStatus.value !== props.edition?.status &&
    !props.loading &&
    !props.submitting,
);

const handleConfirm = () => {
  if (!canConfirm.value || !selectedStatus.value) return;
  emit("confirm", selectedStatus.value);
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent
      dir="rtl"
      class="gap-4 rounded-3xl p-2.5 sm:max-w-md"
    >
      <DialogHeader class="text-right">
        <DialogTitle class="text-sm font-bold">تغییر وضعیت دوره</DialogTitle>
        <DialogDescription v-if="edition" class="text-xs text-muted-foreground">
          {{ edition.series?.name ?? "—" }} — {{ edition.season?.name ?? "—" }}
        </DialogDescription>
      </DialogHeader>

      <div v-if="loading" class="flex flex-col gap-2.5 py-2" aria-hidden="true">
        <Skeleton class="h-6 w-36 rounded-full" />
        <Skeleton class="h-12 w-full rounded-2xl" />
        <Skeleton class="h-12 w-full rounded-2xl" />
        <Skeleton class="h-12 w-full rounded-2xl" />
        <Skeleton class="h-12 w-full rounded-2xl" />
      </div>

      <div v-else-if="edition" class="flex flex-col gap-3.5">
        <div
          class="flex items-center justify-between rounded-2xl bg-muted/40 px-3.5 py-2.5 text-xs"
        >
          <span class="text-muted-foreground">وضعیت فعلی:</span>
          <Badge variant="secondary" class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {{ labelFor(edition.status) }}
          </Badge>
        </div>

        <div class="flex flex-col gap-2" role="radiogroup" aria-label="وضعیت جدید دوره">
          <button
            v-for="opt in statusOptions"
            :key="opt.status"
            type="button"
            role="radio"
            :aria-checked="selectedStatus === opt.status"
            :disabled="Boolean(opt.lock) || opt.status === edition.status || submitting"
            :class="
              cn(
                'flex w-full flex-col items-start gap-1 rounded-2xl border px-3.5 py-2.5 text-right text-xs transition-colors',
                opt.lock || opt.status === edition.status
                  ? 'cursor-not-allowed border-border/60 bg-muted/30 opacity-65'
                  : selectedStatus === opt.status
                    ? 'cursor-pointer border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'cursor-pointer border-border bg-card hover:bg-muted/40',
              )
            "
            @click="selectedStatus = opt.status"
          >
            <div class="flex w-full items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span
                  :class="
                    cn(
                      'flex size-4 shrink-0 items-center justify-center rounded-full border',
                      selectedStatus === opt.status
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground/40',
                    )
                  "
                  aria-hidden="true"
                >
                  <span
                    v-if="selectedStatus === opt.status"
                    class="size-1.5 rounded-full bg-white"
                  />
                </span>
                <span class="font-semibold text-foreground">
                  {{ labelFor(opt.status) }}
                </span>
              </div>

              <Badge
                v-if="opt.status === edition.status"
                variant="outline"
                class="rounded-full px-2 py-0 text-[10px]"
              >
                فعلی
              </Badge>
              <icon-lock
                v-else-if="opt.lock"
                class="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </div>

            <p
              v-if="opt.lock"
              class="pr-6 text-[11px] leading-5 text-muted-foreground"
            >
              {{ opt.lock.message }}
            </p>
          </button>
        </div>

        <p
          class="rounded-2xl border border-border/70 bg-muted/30 px-3 py-2.5 text-[11px] leading-5 text-muted-foreground"
        >
          در وضعیت در حال ثبت‌نام، پس از پایان مهلت ترکیب، در صورت ثبت حداقل دو
          تیم با حداقل تعداد بازیکن مجاز، دوره به‌صورت خودکار «در جریان» می‌شود.
        </p>
      </div>

      <DialogFooter class="flex flex-row items-center justify-end gap-2 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          :disabled="submitting"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="button"
          :disabled="!canConfirm"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
          @click="handleConfirm"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>تایید تغییر وضعیت</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
