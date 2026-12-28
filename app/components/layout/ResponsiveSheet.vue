<script setup lang="ts">
import { cn } from "~/lib/utils";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    description?: string;
    side?: "left" | "right";
    showCloseButton?: boolean;
    drawerContentClass?: string;
    sheetContentClass?: string;
  }>(),
  {
    title: "",
    description: "",
    side: "left",
    showCloseButton: true,
    drawerContentClass: "h-screen max-h-screen mt-0 rounded-none",
    sheetContentClass: "w-full sm:max-w-md p-0 gap-0",
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
}>();

const { isDesktop } = useViewport();
</script>

<template>
  <Sheet
    v-if="isDesktop"
    :open="props.open"
    @update:open="emit('update:open', $event)"
  >
    <SheetContent
      :side="props.side"
      :show-close-button="props.showCloseButton"
      dir="rtl"
      :class="cn('flex flex-col overflow-hidden', props.sheetContentClass)"
    >
      <SheetHeader
        v-if="$slots.header || props.title || props.description"
        class="border-b border-border/60 pb-4"
      >
        <SheetTitle v-if="$slots.header && !props.title" class="sr-only">
          پنل
        </SheetTitle>
        <SheetDescription
          v-if="$slots.header && !props.description"
          class="sr-only"
        >
          محتوای پنل
        </SheetDescription>
        <slot name="header">
          <SheetTitle v-if="props.title">{{ props.title }}</SheetTitle>
          <SheetDescription v-if="props.description">
            {{ props.description }}
          </SheetDescription>
        </slot>
      </SheetHeader>

      <div class="flex-1 overflow-y-auto">
        <slot />
      </div>

      <SheetFooter
        v-if="$slots.footer"
        class="border-t border-border/60 pt-4"
      >
        <slot name="footer" />
      </SheetFooter>
    </SheetContent>
  </Sheet>

  <Drawer
    v-else
    :open="props.open"
    @update:open="emit('update:open', $event)"
  >
    <DrawerContent :class="props.drawerContentClass">
      <DrawerHeader v-if="$slots.header || props.title || props.description">
        <DrawerTitle v-if="$slots.header && !props.title" class="sr-only">
          پنل
        </DrawerTitle>
        <DrawerDescription
          v-if="$slots.header && !props.description"
          class="sr-only"
        >
          محتوای پنل
        </DrawerDescription>
        <slot name="header">
          <DrawerTitle v-if="props.title">{{ props.title }}</DrawerTitle>
          <DrawerDescription v-if="props.description">
            {{ props.description }}
          </DrawerDescription>
        </slot>
      </DrawerHeader>

      <slot />

      <DrawerFooter v-if="$slots.footer">
        <slot name="footer" />
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>
