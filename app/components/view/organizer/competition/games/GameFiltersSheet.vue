<script setup lang="ts">
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  GameFilterState,
  GameStageFilter,
} from "~/composables/organizer/competition/types";
import type { OrganizerLeagueTeamDropdownOption } from "~/store/dropdown/state";

const props = defineProps<{
  open: boolean;
  filters: GameFilterState;
  teams: OrganizerLeagueTeamDropdownOption[];
  hasActiveFilters: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "filter-change"): void;
  (e: "date-change"): void;
  (e: "clear-filters"): void;
}>();

const teamComboboxOpen = ref(false);

const STAGE_OPTIONS: Array<{ value: "ALL" | GameStageFilter; label: string }> = [
  { value: "ALL", label: "همه مراحل" },
  { value: "GROUP", label: "مرحله گروهی" },
  { value: "BRACKET", label: "مرحله حذفی (براکت)" },
];

const stageModel = computed<string>({
  get: () => props.filters.stage ?? "ALL",
  set: (val) => {
    props.filters.stage = val === "ALL" ? null : (val as GameStageFilter);
    emit("filter-change");
  },
});

const selectedTeamOption = computed<OrganizerLeagueTeamDropdownOption | null>(
  () => props.teams.find((t) => t.value === props.filters.leagueTeamId) ?? null,
);

const onTeamSelect = (val: unknown) => {
  const opt = val as OrganizerLeagueTeamDropdownOption | null;
  props.filters.leagueTeamId = opt?.value ?? null;
  teamComboboxOpen.value = false;
  emit("filter-change");
};

const clearTeam = () => {
  props.filters.leagueTeamId = null;
  emit("filter-change");
};

const dateFromModel = computed<string>({
  get: () => props.filters.dateFrom ?? "",
  set: (val) => {
    props.filters.dateFrom = val ?? "";
    emit("date-change");
  },
});

const dateToModel = computed<string>({
  get: () => props.filters.dateTo ?? "",
  set: (val) => {
    props.filters.dateTo = val ?? "";
    emit("date-change");
  },
});
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    title="فیلترهای بیشتر بازی‌ها"
    description="بازی‌ها را بر اساس مرحله، تیم یا بازه زمانی محدود کنید."
    sheet-content-class="w-full sm:max-w-md p-0 gap-0"
    drawer-content-class="h-[78vh] max-h-[78vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-col gap-5 overflow-y-auto px-5 py-4" dir="rtl">
      <!-- Stage Filter -->
      <div class="flex flex-col gap-1.5">
        <Label class="text-xs font-semibold">مرحله مسابقات</Label>
        <Select v-model="stageModel">
          <SelectTrigger class="h-9 w-full rounded-xl bg-card text-xs">
            <SelectValue placeholder="همه مراحل" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            <SelectItem
              v-for="opt in STAGE_OPTIONS"
              :key="opt.value"
              :value="opt.value"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- Team Filter (Searchable Combobox) -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between">
          <Label class="text-xs font-semibold">تیم</Label>
          <Button
            v-if="filters.leagueTeamId"
            type="button"
            variant="ghost"
            size="sm"
            class="h-6 cursor-pointer px-2 text-[11px] text-muted-foreground"
            @click="clearTeam"
          >
            پاک‌کردن
          </Button>
        </div>

        <Combobox
          v-model:open="teamComboboxOpen"
          :model-value="selectedTeamOption"
          by="value"
          dir="rtl"
          class="w-full"
          @update:model-value="onTeamSelect"
        >
          <ComboboxAnchor as-child>
            <ComboboxTrigger as-child>
              <Button
                type="button"
                variant="outline"
                class="h-9 w-full cursor-pointer justify-between gap-2 rounded-xl bg-card px-3.5 text-right text-xs font-normal"
              >
                <span
                  class="truncate"
                  :class="
                    selectedTeamOption
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  "
                >
                  {{ selectedTeamOption?.label ?? "همه تیم‌ها" }}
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
            class="w-[var(--reka-combobox-trigger-width)] min-w-[240px] rounded-2xl"
            dir="rtl"
          >
            <ComboboxInput
              dir="rtl"
              placeholder="جستجوی نام تیم..."
              class="h-9 text-xs"
            />
            <ComboboxEmpty dir="rtl" class="py-4 text-xs text-muted-foreground">
              تیمی یافت نشد.
            </ComboboxEmpty>
            <ComboboxViewport class="max-h-[240px]">
              <ComboboxGroup dir="rtl">
                <ComboboxItem
                  v-for="team in teams"
                  :key="team.value"
                  :value="team"
                  :text-value="team.label"
                  class="cursor-pointer justify-between gap-2 py-2 text-xs"
                >
                  <div class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate font-medium">{{ team.label }}</span>
                    <span
                      v-if="team.organizationName"
                      class="truncate text-[10.5px] text-muted-foreground"
                    >
                      {{ team.organizationName }}
                    </span>
                  </div>
                  <ComboboxItemIndicator>
                    <icon-check
                      class="size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  </ComboboxItemIndicator>
                </ComboboxItem>
              </ComboboxGroup>
            </ComboboxViewport>
          </ComboboxList>
        </Combobox>
      </div>

      <!-- Date Range -->
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <Label for="game-filter-date-from" class="text-xs font-semibold">
            از تاریخ
          </Label>
          <ClientOnly>
            <date-picker
              id="game-filter-date-from"
              v-model="dateFromModel"
              simple
              clearable
              placeholder="از تاریخ"
              format="jYYYY/jMM/jDD"
              display-format="jYYYY/jMM/jDD"
              class="default-scroll w-full text-center text-xs"
              color="#005F78"
            />
          </ClientOnly>
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="game-filter-date-to" class="text-xs font-semibold">
            تا تاریخ
          </Label>
          <ClientOnly>
            <date-picker
              id="game-filter-date-to"
              v-model="dateToModel"
              simple
              clearable
              placeholder="تا تاریخ"
              format="jYYYY/jMM/jDD"
              display-format="jYYYY/jMM/jDD"
              class="default-scroll w-full text-center text-xs"
              color="#005F78"
            />
          </ClientOnly>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-between gap-2 px-1">
        <Button
          type="button"
          variant="outline"
          :disabled="!hasActiveFilters"
          class="cursor-pointer rounded-full px-4 text-xs"
          @click="emit('clear-filters')"
        >
          حذف همه فیلترها
        </Button>
        <Button
          type="button"
          class="cursor-pointer rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
          @click="emit('update:open', false)"
        >
          مشاهده نتایج
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
