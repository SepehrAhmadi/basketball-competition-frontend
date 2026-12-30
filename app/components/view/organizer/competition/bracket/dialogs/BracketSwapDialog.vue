<script setup lang="ts">
import { computed, ref, watch } from "vue";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { SwappableOption } from "~/composables/organizer/competition/useBracket";

const props = withDefaults(
  defineProps<{
    open: boolean;
    options: SwappableOption[];
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: { firstKey: string; secondKey: string }): void;
}>();

const firstKey = ref<string | null>(null);
const secondKey = ref<string | null>(null);
const firstOpen = ref(false);
const secondOpen = ref(false);

const firstOption = computed<SwappableOption | null>(
  () => props.options.find((o) => o.key === firstKey.value) ?? null,
);

const secondOptions = computed(() =>
  props.options.filter((o) => o.key !== firstKey.value),
);

const secondOption = computed<SwappableOption | null>(
  () => secondOptions.value.find((o) => o.key === secondKey.value) ?? null,
);

const onSelectFirst = (val: unknown) => {
  const opt = val as SwappableOption | null;
  firstKey.value = opt?.key ?? null;
  firstOpen.value = false;
  if (firstKey.value && firstKey.value === secondKey.value) {
    secondKey.value = null;
  }
};

const onSelectSecond = (val: unknown) => {
  const opt = val as SwappableOption | null;
  secondKey.value = opt?.key ?? null;
  secondOpen.value = false;
};

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      firstKey.value = null;
      secondKey.value = null;
      firstOpen.value = false;
      secondOpen.value = false;
    }
  },
);

const onSubmit = () => {
  if (!firstKey.value || !secondKey.value || props.loading) return;
  emit("submit", { firstKey: firstKey.value, secondKey: secondKey.value });
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          جابه‌جایی تیم‌ها در براکت
        </DialogTitle>
        <DialogDescription class="pt-1 text-xs leading-6 text-muted-foreground">
          دو تیم ورودی (شامل تیم‌های دارای استراحت) را برای جابه‌جایی جایگاه
          انتخاب کنید. فقط سری‌هایی که هنوز بازی ثبت‌شده ندارند قابل جابه‌جایی
          هستند.
        </DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-4 py-1" dir="rtl">
        <!-- First Team -->
        <div class="flex flex-col gap-1.5">
          <Label class="text-xs font-semibold">
            تیم اول
            <span class="text-destructive">*</span>
          </Label>
          <Combobox
            v-model:open="firstOpen"
            :model-value="firstOption"
            by="key"
            dir="rtl"
            class="w-full"
            @update:model-value="onSelectFirst"
          >
            <ComboboxAnchor as-child>
              <ComboboxTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  :disabled="loading"
                  class="h-9 w-full cursor-pointer justify-between gap-2 rounded-xl bg-card px-3.5 text-right text-xs font-normal"
                >
                  <span
                    class="truncate"
                    :class="
                      firstOption ? 'text-foreground' : 'text-muted-foreground'
                    "
                  >
                    {{ firstOption?.label ?? "انتخاب تیم اول" }}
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
                placeholder="جستجوی نام تیم..."
                class="h-9 text-xs"
              />
              <ComboboxEmpty
                dir="rtl"
                class="py-4 text-xs text-muted-foreground"
              >
                تیمی برای جابه‌جایی یافت نشد.
              </ComboboxEmpty>
              <ComboboxViewport class="max-h-[220px]">
                <ComboboxGroup dir="rtl">
                  <ComboboxItem
                    v-for="opt in options"
                    :key="opt.key"
                    :value="opt"
                    :text-value="opt.label"
                    class="cursor-pointer justify-between gap-2 py-2 text-xs"
                  >
                    <span class="truncate">{{ opt.label }}</span>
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

        <!-- Second Team -->
        <div class="flex flex-col gap-1.5">
          <Label class="text-xs font-semibold">
            تیم دوم
            <span class="text-destructive">*</span>
          </Label>
          <Combobox
            v-model:open="secondOpen"
            :model-value="secondOption"
            by="key"
            dir="rtl"
            class="w-full"
            @update:model-value="onSelectSecond"
          >
            <ComboboxAnchor as-child>
              <ComboboxTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  :disabled="loading"
                  class="h-9 w-full cursor-pointer justify-between gap-2 rounded-xl bg-card px-3.5 text-right text-xs font-normal"
                >
                  <span
                    class="truncate"
                    :class="
                      secondOption ? 'text-foreground' : 'text-muted-foreground'
                    "
                  >
                    {{ secondOption?.label ?? "انتخاب تیم دوم" }}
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
                placeholder="جستجوی نام تیم..."
                class="h-9 text-xs"
              />
              <ComboboxEmpty
                dir="rtl"
                class="py-4 text-xs text-muted-foreground"
              >
                تیمی برای جابه‌جایی یافت نشد.
              </ComboboxEmpty>
              <ComboboxViewport class="max-h-[220px]">
                <ComboboxGroup dir="rtl">
                  <ComboboxItem
                    v-for="opt in secondOptions"
                    :key="opt.key"
                    :value="opt"
                    :text-value="opt.label"
                    class="cursor-pointer justify-between gap-2 py-2 text-xs"
                  >
                    <span class="truncate">{{ opt.label }}</span>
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
      </div>

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="loading"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="button"
          size="sm"
          :disabled="loading || !firstKey || !secondKey"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
          @click="onSubmit"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-exchange v-else class="size-3.5" aria-hidden="true" />
          <span>جابه‌جایی</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
