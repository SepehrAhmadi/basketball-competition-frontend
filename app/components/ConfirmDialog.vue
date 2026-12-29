<script setup lang="ts">
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

export type ConfirmDialogVariant = "destructive" | "primary" | "default";
export type ConfirmDialogIcon = "trash" | "close" | "logout" | "check" | "none";

const props = withDefaults(
  defineProps<{
    open?: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: ConfirmDialogVariant;
    icon?: ConfirmDialogIcon;
    loading?: boolean;
    disabled?: boolean;
  }>(),
  {
    open: undefined,
    description: "",
    confirmText: "تأیید",
    cancelText: "انصراف",
    variant: "destructive",
    icon: "none",
    loading: false,
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "confirm"): void;
}>();

const internalOpen = ref(false);
const isControlled = computed(() => props.open !== undefined);

const dialogOpen = computed({
  get: () => (isControlled.value ? Boolean(props.open) : internalOpen.value),
  set: (value: boolean) => {
    if (isControlled.value) {
      emit("update:open", value);
    } else {
      internalOpen.value = value;
    }
  },
});

const confirmButtonClass = computed(() => {
  if (props.variant === "primary") {
    return "cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90";
  }
  if (props.variant === "default") {
    return "cursor-pointer gap-1.5 rounded-full bg-foreground px-5 text-xs font-semibold text-background hover:bg-foreground/90";
  }
  return "cursor-pointer gap-1.5 rounded-full bg-destructive px-5 text-xs font-semibold text-white hover:bg-destructive/90";
});

const handleConfirm = () => {
  if (props.disabled || props.loading) return;
  emit("confirm");
  if (!isControlled.value) {
    internalOpen.value = false;
  }
};
</script>

<template>
  <Dialog v-model:open="dialogOpen">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          {{ title }}
        </DialogTitle>
        <DialogDescription
          v-if="description || $slots.description"
          class="pt-1 text-xs leading-6 text-muted-foreground"
        >
          <slot name="description">{{ description }}</slot>
        </DialogDescription>
      </DialogHeader>

      <slot />

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="loading"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="dialogOpen = false"
        >
          {{ cancelText }}
        </Button>

        <Button
          type="button"
          size="sm"
          :disabled="disabled || loading"
          :class="confirmButtonClass"
          @click="handleConfirm"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <template v-else>
            <slot name="confirm-icon">
              <icon-trash
                v-if="icon === 'trash'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-close
                v-else-if="icon === 'close'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-logout
                v-else-if="icon === 'logout'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-check
                v-else-if="icon === 'check'"
                class="size-3.5"
                aria-hidden="true"
              />
            </slot>
          </template>
          <span>{{ confirmText }}</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
