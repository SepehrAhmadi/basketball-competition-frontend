<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <DrawerHeader>
        <DrawerTitle>فیلتر بازی‌های من</DrawerTitle>
        <DrawerDescription>بازی‌ها را بر اساس فصل، رده سنی و لیگ فیلتر کنید</DrawerDescription>
      </DrawerHeader>

      <div class="flex flex-col gap-4 px-4">
        <div class="flex flex-col gap-1">
          <CustomLabel label="فصل" />
          <Select v-model="draft.seasonId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب فصل">
              <SelectValue placeholder="همه" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3"> همه </SelectItem>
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
          <Select v-model="draft.ageCategoryId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب رده سنی">
              <SelectValue placeholder="همه" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3"> همه </SelectItem>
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
          <Select v-model="draft.seriesId" dir="rtl">
            <SelectTrigger class="w-full" aria-label="انتخاب لیگ">
              <SelectValue placeholder="همه" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectGroup>
                <SelectItem value="all" class="px-3"> همه </SelectItem>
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
      </div>

      <DrawerFooter>
        <Button class="dark:text-gray-300" @click="applyFilters">
          اعمال فیلتر
        </Button>
        <Button variant="outline" @click="clearFilters"> حذف فیلترها </Button>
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

export interface MyGamesFilterValue {
  seasonId: number | null;
  ageCategoryId: number | null;
  seriesId: number | null;
}

const props = defineProps<{
  open: boolean;
  modelValue: MyGamesFilterValue;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "apply", value: MyGamesFilterValue): void;
}>();

const dropdownStore = useDropdownStore();
const { seasonOptions, ageCategoryOptions, seriesOptions } =
  storeToRefs(dropdownStore);

const draft = ref({
  seasonId: "all",
  ageCategoryId: "all",
  seriesId: "all",
});

const toDraftValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "all";
  return String(value);
};

const filteredSeriesOptions = computed(() => {
  if (draft.value.ageCategoryId === "all") return seriesOptions.value;
  const ageId = Number(draft.value.ageCategoryId);
  return seriesOptions.value.filter(
    (item) => item.ageCategoryId === undefined || item.ageCategoryId === ageId,
  );
});

watch(
  () => draft.value.ageCategoryId,
  () => {
    if (draft.value.seriesId === "all") return;
    const stillValid = filteredSeriesOptions.value.some(
      (item) => String(item.value) === draft.value.seriesId,
    );
    if (!stillValid) {
      draft.value.seriesId = "all";
    }
  },
);

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    dropdownStore.getSeasonOptions();
    dropdownStore.getAgeCategoryOptions();
    dropdownStore.getSeriesOptions();
    draft.value = {
      seasonId: toDraftValue(props.modelValue?.seasonId),
      ageCategoryId: toDraftValue(props.modelValue?.ageCategoryId),
      seriesId: toDraftValue(props.modelValue?.seriesId),
    };
  },
);

const normalizeId = (value: string): number | null => {
  if (!value || value === "all") return null;
  const numeric = Number(value);
  return Number.isNaN(numeric) ? null : numeric;
};

const applyFilters = () => {
  emit("apply", {
    seasonId: normalizeId(draft.value.seasonId),
    ageCategoryId: normalizeId(draft.value.ageCategoryId),
    seriesId: normalizeId(draft.value.seriesId),
  });
};

const clearFilters = () => {
  draft.value = { seasonId: "all", ageCategoryId: "all", seriesId: "all" };
  emit("apply", { seasonId: null, ageCategoryId: null, seriesId: null });
};
</script>
