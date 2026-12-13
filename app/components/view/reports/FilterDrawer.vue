<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <DrawerHeader>
        <DrawerTitle>فیلتر بازه گزارشات</DrawerTitle>
        <DrawerDescription>
          آمار و رکوردها را بر اساس فصل، رده سنی، لیگ یا دوره مشخص محدود کنید
        </DrawerDescription>
      </DrawerHeader>

      <div class="flex flex-col gap-4 px-4 overflow-y-auto flex-1">
        <div class="flex flex-col gap-1">
          <CustomLabel label="فصل" />
          <Select v-model="draftSeasonId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب فصل">
              <SelectValue placeholder="همه فصل‌ها" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3">همه فصل‌ها</SelectItem>
                <SelectItem
                  v-for="option in seasonOptions"
                  :key="option.value"
                  :value="String(option.value)"
                  class="px-3"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div class="flex flex-col gap-1">
          <CustomLabel label="رده سنی" />
          <Select v-model="draftAgeCategoryId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب رده سنی">
              <SelectValue placeholder="همه رده‌های سنی" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3">همه رده‌های سنی</SelectItem>
                <SelectItem
                  v-for="option in ageCategoryOptions"
                  :key="option.value"
                  :value="String(option.value)"
                  class="px-3"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div class="flex flex-col gap-1">
          <CustomLabel label="لیگ" />
          <Select v-model="draftSeriesId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب لیگ">
              <SelectValue placeholder="همه لیگ‌ها" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3">همه لیگ‌ها</SelectItem>
                <SelectItem
                  v-for="option in filteredSeriesOptions"
                  :key="option.value"
                  :value="String(option.value)"
                  class="px-3"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div class="flex flex-col gap-1">
          <CustomLabel label="دوره مشخص" />
          <Select v-model="draftEditionId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب دوره مشخص">
              <SelectValue placeholder="همه دوره‌ها" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3">همه دوره‌ها</SelectItem>
                <SelectItem
                  v-for="option in filteredEditionOptions"
                  :key="option.value"
                  :value="String(option.value)"
                  class="px-3"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DrawerFooter>
        <Button class="dark:text-gray-300" @click="applyFilters">
          اعمال فیلتر
        </Button>
        <Button variant="outline" @click="clearFilters">
          همه لیگ‌ها و دوره‌ها
        </Button>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>

<script setup lang="ts">
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useDropdownStore } from "~/store/dropdown";
import type { ScopeFilterValue } from "~/store/publicProfile/state";

const props = defineProps<{
  open: boolean;
  modelValue: ScopeFilterValue;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "apply", value: ScopeFilterValue): void;
}>();

const dropdownStore = useDropdownStore();
const { seasonOptions, ageCategoryOptions, seriesOptions, editionOptions } =
  storeToRefs(dropdownStore);

const draftSeasonId = ref("all");
const draftAgeCategoryId = ref("all");
const draftSeriesId = ref("all");
const draftEditionId = ref("all");
const syncingFromProps = ref(false);

const toNumericOrNull = (val: string): number | null => {
  if (!val || val === "all") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

const filteredSeriesOptions = computed(() => {
  const ageId = toNumericOrNull(draftAgeCategoryId.value);
  if (ageId === null) return seriesOptions.value;
  return seriesOptions.value.filter(
    (item) => item.ageCategoryId === undefined || item.ageCategoryId === ageId,
  );
});

const filteredEditionOptions = computed(() => {
  const seasonId = toNumericOrNull(draftSeasonId.value);
  const ageId = toNumericOrNull(draftAgeCategoryId.value);
  const seriesId = toNumericOrNull(draftSeriesId.value);

  return editionOptions.value.filter((ed) => {
    if (seasonId !== null && ed.seasonId !== undefined && ed.seasonId !== seasonId) {
      return false;
    }
    if (
      ageId !== null &&
      ed.ageCategoryId !== undefined &&
      ed.ageCategoryId !== ageId
    ) {
      return false;
    }
    if (seriesId !== null && ed.seriesId !== undefined && ed.seriesId !== seriesId) {
      return false;
    }
    return true;
  });
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    dropdownStore.getSeasonOptions();
    dropdownStore.getAgeCategoryOptions();
    dropdownStore.getSeriesOptions();
    dropdownStore.getEditionOptions();
    syncingFromProps.value = true;
    draftSeasonId.value =
      props.modelValue.seasonId !== null ? String(props.modelValue.seasonId) : "all";
    draftAgeCategoryId.value =
      props.modelValue.ageCategoryId !== null
        ? String(props.modelValue.ageCategoryId)
        : "all";
    draftSeriesId.value =
      props.modelValue.seriesId !== null ? String(props.modelValue.seriesId) : "all";
    draftEditionId.value =
      props.modelValue.editionId !== null ? String(props.modelValue.editionId) : "all";
    nextTick(() => {
      syncingFromProps.value = false;
    });
  },
);

watch(draftAgeCategoryId, () => {
  if (syncingFromProps.value) return;
  const seriesId = toNumericOrNull(draftSeriesId.value);
  if (
    seriesId !== null &&
    !filteredSeriesOptions.value.some((s) => s.value === seriesId)
  ) {
    draftSeriesId.value = "all";
  }
  const editionId = toNumericOrNull(draftEditionId.value);
  if (
    editionId !== null &&
    !filteredEditionOptions.value.some((ed) => ed.value === editionId)
  ) {
    draftEditionId.value = "all";
  }
});

watch([draftSeasonId, draftSeriesId], () => {
  if (syncingFromProps.value) return;
  const editionId = toNumericOrNull(draftEditionId.value);
  if (
    editionId !== null &&
    !filteredEditionOptions.value.some((ed) => ed.value === editionId)
  ) {
    draftEditionId.value = "all";
  }
});

const applyFilters = () => {
  emit("apply", {
    seasonId: toNumericOrNull(draftSeasonId.value),
    ageCategoryId: toNumericOrNull(draftAgeCategoryId.value),
    seriesId: toNumericOrNull(draftSeriesId.value),
    editionId: toNumericOrNull(draftEditionId.value),
  });
};

const clearFilters = () => {
  draftSeasonId.value = "all";
  draftAgeCategoryId.value = "all";
  draftSeriesId.value = "all";
  draftEditionId.value = "all";
  emit("apply", {
    seasonId: null,
    ageCategoryId: null,
    seriesId: null,
    editionId: null,
  });
};
</script>
