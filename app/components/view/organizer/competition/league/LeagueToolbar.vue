<script setup lang="ts">
import { computed, ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from "@/components/ui/combobox";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { OrganizerLeagueEditionDropdownOption } from "~/store/dropdown/state";
import type { LeagueEditionStatus } from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    modelValue: number | null;
    items: OrganizerLeagueEditionDropdownOption[];
    searchTerm: string;
    selectDisabled: boolean;
    refreshDisabled: boolean;
    refreshLoading?: boolean;
    optionsLoading?: boolean;
    statusLabels?: Record<string, string>;
  }>(),
  {
    refreshLoading: false,
    optionsLoading: false,
    statusLabels: () => ({}),
  },
);

const emit = defineEmits<{
  (e: "select", id: number | null): void;
  (e: "search", text: string): void;
  (e: "refresh"): void;
}>();

const comboboxOpen = ref(false);

const selectedOption = computed<OrganizerLeagueEditionDropdownOption | null>(
  () => props.items.find((o) => o.value === props.modelValue) ?? null,
);

const handleModelChange = (value: unknown) => {
  const opt = value as OrganizerLeagueEditionDropdownOption | null;
  emit("select", opt?.value ?? null);
  comboboxOpen.value = false;
};

const clearSelection = () => {
  emit("select", null);
};

const statusLabel = (status?: LeagueEditionStatus) => {
  if (!status) return "";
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

const statusBadgeClass = (status?: LeagueEditionStatus) => {
  switch (status) {
    case "ACTIVE":
      return "shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REGISTRATION":
      return "shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300";
    case "FINISHED":
      return "shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground/80";
    default:
      return "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground";
  }
};
</script>

<template>
  <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
    <CardContent
      class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
    >
      <!-- Standard Header Title (Start / Right in RTL) -->
      <div class="flex shrink-0 items-start gap-3">
        <div
          class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
        >
          <icon-row-chart class="size-5" aria-hidden="true" />
        </div>
        <div class="flex flex-col gap-1">
          <h2 class="text-base font-bold text-foreground">مدیریت مسابقات</h2>
          <p class="text-xs text-muted-foreground">
            گروه‌بندی، جدول رده‌بندی، زمان‌بندی بازی‌ها و جدول حذفی دوره‌های
            لیگ را مدیریت کنید.
          </p>
        </div>
      </div>

      <!-- League Selector & Refresh (End / Left in RTL) -->
      <div class="flex w-full min-w-0 flex-1 items-center gap-2">
        <div class="relative flex min-w-0 flex-1 items-center gap-1.5">
          <Combobox
            v-model:open="comboboxOpen"
            :model-value="selectedOption"
            by="value"
            :disabled="selectDisabled"
            dir="rtl"
            class="w-full min-w-0 flex-1"
            @update:model-value="handleModelChange"
          >
            <ComboboxAnchor as-child>
              <ComboboxTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  :disabled="selectDisabled"
                  class="h-9 w-full min-w-0 cursor-pointer justify-between gap-2 rounded-xl bg-background px-3.5 text-right text-xs font-normal"
                  aria-label="انتخاب دوره لیگ"
                >
                  <span
                    class="flex min-w-0 flex-1 items-center gap-2 truncate"
                    :class="
                      selectedOption ? 'text-foreground' : 'text-muted-foreground'
                    "
                  >
                    <span class="truncate">
                      {{ selectedOption?.label ?? "انتخاب دوره لیگ..." }}
                    </span>
                    <Badge
                      v-if="selectedOption?.status"
                      variant="secondary"
                      :class="statusBadgeClass(selectedOption.status)"
                    >
                      {{ statusLabel(selectedOption.status) }}
                    </Badge>
                  </span>
                  <icon-arrow-down
                    class="size-3.5 shrink-0 text-muted-foreground opacity-70"
                    aria-hidden="true"
                  />
                </Button>
              </ComboboxTrigger>
            </ComboboxAnchor>

            <ComboboxList
              align="start"
              class="w-[var(--reka-combobox-trigger-width)] min-w-[260px] rounded-2xl"
              dir="rtl"
            >
              <ComboboxInput
                dir="rtl"
                placeholder="جستجوی نام سری لیگ..."
                class="h-9 text-xs"
              />

              <div
                v-if="optionsLoading && items.length === 0"
                class="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground"
              >
                <Spinner class="size-3.5" />
                <span>در حال دریافت...</span>
              </div>

              <ComboboxEmpty
                v-else
                dir="rtl"
                class="py-4 text-xs text-muted-foreground"
              >
                دوره لیگی یافت نشد.
              </ComboboxEmpty>

              <ComboboxViewport v-if="!optionsLoading" class="max-h-[260px]">
                <ComboboxGroup dir="rtl">
                  <ComboboxItem
                    v-for="opt in items"
                    :key="opt.value"
                    :value="opt"
                    :text-value="opt.label"
                    class="cursor-pointer justify-between gap-2 py-2 text-xs"
                  >
                    <span class="min-w-0 flex-1 truncate">{{ opt.label }}</span>
                    <div class="flex shrink-0 items-center gap-1.5">
                      <Badge
                        v-if="opt.status"
                        variant="secondary"
                        :class="statusBadgeClass(opt.status)"
                      >
                        {{ statusLabel(opt.status) }}
                      </Badge>
                      <ComboboxItemIndicator>
                        <icon-check
                          class="size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </ComboboxItemIndicator>
                    </div>
                  </ComboboxItem>
                </ComboboxGroup>
              </ComboboxViewport>
            </ComboboxList>
          </Combobox>

          <Tooltip v-if="modelValue && !selectDisabled">
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-9 shrink-0 cursor-pointer rounded-full"
                aria-label="پاک کردن انتخاب لیگ"
                @click="clearSelection"
              >
                <icon-close class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">حذف انتخاب</TooltipContent>
          </Tooltip>
        </div>

        <!-- Refresh Button -->
        <Tooltip>
          <TooltipTrigger as-child>
            <span class="inline-flex shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="refreshDisabled || refreshLoading"
                class="size-9 cursor-pointer rounded-full"
                aria-label="بروزرسانی"
                @click="emit('refresh')"
              >
                <Spinner v-if="refreshLoading" class="size-4" />
                <icon-refresh v-else class="size-4" aria-hidden="true" />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent side="top">بروزرسانی</TooltipContent>
        </Tooltip>
      </div>
    </CardContent>
  </Card>
</template>
