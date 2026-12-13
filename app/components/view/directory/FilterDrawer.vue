<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <DrawerHeader>
        <DrawerTitle>فیلتر باشگاه‌ها و تیم‌ها</DrawerTitle>
        <DrawerDescription>تیم‌ها را بر اساس رده سنی فیلتر کنید</DrawerDescription>
      </DrawerHeader>

      <div class="flex flex-col gap-4 px-4">
        <div class="flex flex-col gap-1">
          <CustomLabel label="رده سنی" />
          <Select v-model="draftAgeCategoryId" dir="rtl">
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

const props = defineProps<{
  open: boolean;
  ageCategoryId: number | null;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "apply", ageCategoryId: number | null): void;
}>();

const dropdownStore = useDropdownStore();
const { ageCategoryOptions } = storeToRefs(dropdownStore);

const draftAgeCategoryId = ref("all");

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    dropdownStore.getAgeCategoryOptions();
    draftAgeCategoryId.value =
      props.ageCategoryId !== null && props.ageCategoryId !== undefined
        ? String(props.ageCategoryId)
        : "all";
  },
);

const applyFilters = () => {
  if (!draftAgeCategoryId.value || draftAgeCategoryId.value === "all") {
    emit("apply", null);
    return;
  }
  const numeric = Number(draftAgeCategoryId.value);
  emit("apply", Number.isNaN(numeric) ? null : numeric);
};

const clearFilters = () => {
  draftAgeCategoryId.value = "all";
  emit("apply", null);
};
</script>
