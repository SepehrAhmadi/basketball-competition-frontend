<script setup lang="ts">
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const model = defineModel<number>({
  default: 10,
});

withDefaults(
  defineProps<{
    label?: string;
    options?: number[];
    disabled?: boolean;
  }>(),
  {
    label: "تعداد",
    options: () => [10, 25, 50],
    disabled: false,
  },
);

const stringModel = computed<string>({
  get: () => String(model.value),
  set: (v) => {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      model.value = n;
    }
  },
});
</script>

<template>
  <div class="flex items-center gap-2" dir="rtl">
    <span v-if="label" class="shrink-0 text-xs text-muted-foreground">
      {{ label }}
    </span>

    <Select v-model="stringModel" :disabled="disabled">
      <SelectTrigger size="sm" class="h-9 min-w-[76px] rounded-full px-3.5 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem
          v-for="opt in options"
          :key="opt"
          :value="String(opt)"
          class="text-xs"
        >
          {{ opt }}
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
