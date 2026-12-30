<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { GameFilterState } from "~/composables/organizer/competition/types";
import type { DropdownOption, GameStatusValue } from "~/store/dropdown/state";

const props = defineProps<{
  filters: GameFilterState;
  groups: DropdownOption<number>[];
  statuses: DropdownOption<GameStatusValue>[];
  advancedCount: number;
  hasActiveFilters: boolean;
}>();

const emit = defineEmits<{
  (e: "search"): void;
  (e: "group-change"): void;
  (e: "filter-change"): void;
  (e: "open-advanced"): void;
  (e: "clear-filters"): void;
}>();

const groupModel = computed<string>({
  get: () => (props.filters.groupId ? String(props.filters.groupId) : "ALL"),
  set: (val) => {
    props.filters.groupId = val === "ALL" ? null : Number(val);
    emit("group-change");
  },
});

const statusModel = computed<string>({
  get: () => props.filters.status ?? "ALL",
  set: (val) => {
    props.filters.status = val === "ALL" ? null : (val as GameStatusValue);
    emit("filter-change");
  },
});
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-start gap-2.5"
    dir="rtl"
  >
    <!-- Search Input -->
    <div class="relative w-full sm:w-64">
      <icon-search
        class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        v-model="filters.search"
        type="text"
        placeholder="جستجوی نام تیم..."
        class="h-9 rounded-xl bg-card pr-9 text-xs shadow-xs"
        @update:model-value="emit('search')"
      />
    </div>

    <!-- Group Filter -->
    <Select v-model="groupModel">
      <SelectTrigger class="h-9 w-[calc(50%-0.3125rem)] rounded-xl bg-card text-xs shadow-xs sm:w-44">
        <SelectValue placeholder="همه گروه‌ها" />
      </SelectTrigger>
      <SelectContent dir="rtl">
        <SelectItem value="ALL" class="text-xs">همه گروه‌ها</SelectItem>
        <SelectItem
          v-for="g in groups"
          :key="g.value"
          :value="String(g.value)"
          class="text-xs"
        >
          {{ g.label }}
        </SelectItem>
      </SelectContent>
    </Select>

    <!-- Status Filter -->
    <Select v-model="statusModel">
      <SelectTrigger class="h-9 w-[calc(50%-0.3125rem)] rounded-xl bg-card text-xs shadow-xs sm:w-44">
        <SelectValue placeholder="همه وضعیت‌ها" />
      </SelectTrigger>
      <SelectContent dir="rtl">
        <SelectItem value="ALL" class="text-xs">همه وضعیت‌ها</SelectItem>
        <SelectItem
          v-for="s in statuses"
          :key="s.value"
          :value="s.value"
          class="text-xs"
        >
          {{ s.label }}
        </SelectItem>
      </SelectContent>
    </Select>

    <!-- Result Pending Switch -->
    <div
      class="flex h-9 items-center gap-2 rounded-xl border border-border/70 bg-card px-3 shadow-xs"
    >
      <Switch
        id="game-filter-result-pending"
        v-model="filters.resultPending"
        @update:model-value="emit('filter-change')"
      />
      <Label
        for="game-filter-result-pending"
        class="cursor-pointer whitespace-nowrap text-xs font-normal text-foreground"
      >
        فقط نتیجه ثبت‌نشده
      </Label>
    </div>

    <!-- Actions: Stick to end (left in RTL) -->
    <div class="ms-auto flex items-center gap-2">
      <!-- Clear Filters -->
      <Button
        v-if="hasActiveFilters"
        type="button"
        variant="outline"
        size="sm"
        class="h-9 cursor-pointer gap-1.5 rounded-full bg-card px-4 text-xs shadow-xs"
        @click="emit('clear-filters')"
      >
        <icon-close class="size-3.5" aria-hidden="true" />
        <span>حذف فیلترها</span>
      </Button>

      <!-- More Filters Button -->
      <Button
        type="button"
        variant="outline"
        size="sm"
        class="h-9 cursor-pointer gap-1.5 rounded-full bg-card px-4 text-xs shadow-xs"
        @click="emit('open-advanced')"
      >
        <icon-filter class="size-3.5" aria-hidden="true" />
        <span>فیلترهای بیشتر</span>
        <Badge
          v-if="advancedCount > 0"
          variant="secondary"
          class="h-4.5 min-w-4.5 rounded-full px-1 text-[10px] font-bold"
        >
          {{ advancedCount }}
        </Badge>
      </Button>
    </div>
  </div>
</template>
