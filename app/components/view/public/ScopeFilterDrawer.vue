<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <DrawerHeader>
        <DrawerTitle>فیلتر بازه مسابقات</DrawerTitle>
        <DrawerDescription>
          آمار و بازی‌ها را بر اساس فصل، رده سنی، لیگ یا دوره مشخص محدود کنید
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
                  v-for="season in seasons"
                  :key="season.id"
                  :value="String(season.id)"
                  class="px-3"
                >
                  {{ season.name }}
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
                  v-for="age in ageCategories"
                  :key="age.id"
                  :value="String(age.id)"
                  class="px-3"
                >
                  {{ age.name }}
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
                  v-for="seriesItem in filteredSeries"
                  :key="seriesItem.id"
                  :value="String(seriesItem.id)"
                  class="px-3"
                >
                  {{ seriesItem.name }}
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
                  v-for="edition in filteredEditions"
                  :key="edition.id"
                  :value="String(edition.id)"
                  class="px-3"
                >
                  {{ edition.seriesName }} · {{ edition.seasonName }}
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
import type { AvailableScopes, ScopeFilterValue } from "~/store/publicProfile/state";

const props = defineProps<{
  open: boolean;
  availableScopes: AvailableScopes | null;
  modelValue: ScopeFilterValue;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "apply", value: ScopeFilterValue): void;
}>();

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

const seasons = computed(() => props.availableScopes?.seasons ?? []);
const ageCategories = computed(() => props.availableScopes?.ageCategories ?? []);

const filteredSeries = computed(() => {
  const all = props.availableScopes?.series ?? [];
  const ageId = toNumericOrNull(draftAgeCategoryId.value);
  if (ageId === null) return all;
  return all.filter((s) => s.ageCategoryId === ageId);
});

const filteredEditions = computed(() => {
  const all = props.availableScopes?.editions ?? [];
  const seasonId = toNumericOrNull(draftSeasonId.value);
  const ageId = toNumericOrNull(draftAgeCategoryId.value);
  const seriesId = toNumericOrNull(draftSeriesId.value);

  return all.filter((ed) => {
    if (seasonId !== null && ed.seasonId !== seasonId) return false;
    if (ageId !== null && ed.ageCategoryId !== ageId) return false;
    if (seriesId !== null && ed.seriesId !== seriesId) return false;
    return true;
  });
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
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
    !filteredSeries.value.some((s) => s.id === seriesId)
  ) {
    draftSeriesId.value = "all";
  }
  const editionId = toNumericOrNull(draftEditionId.value);
  if (
    editionId !== null &&
    !filteredEditions.value.some((ed) => ed.id === editionId)
  ) {
    draftEditionId.value = "all";
  }
});

watch([draftSeasonId, draftSeriesId], () => {
  if (syncingFromProps.value) return;
  const editionId = toNumericOrNull(draftEditionId.value);
  if (
    editionId !== null &&
    !filteredEditions.value.some((ed) => ed.id === editionId)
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
