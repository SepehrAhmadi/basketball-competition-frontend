<script setup lang="ts">
import { onMounted, ref } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const props = withDefaults(
  defineProps<{
    storageKey: string;
    title?: string;
    description?: string;
  }>(),
  {
    title: "تجربه بهتر در صفحه‌نمایش بزرگ‌تر",
    description:
      "برای کار راحت‌تر با این ابزار، استفاده از تبلت یا دسکتاپ پیشنهاد می‌شود.",
  },
);

const dismissed = ref(false);
const fullKey = `wide-tool-banner:${props.storageKey}`;

onMounted(() => {
  if (!import.meta.client) return;
  try {
    dismissed.value = sessionStorage.getItem(fullKey) === "1";
  } catch {
    dismissed.value = false;
  }
});

const dismiss = () => {
  dismissed.value = true;
  if (!import.meta.client) return;
  try {
    sessionStorage.setItem(fullKey, "1");
  } catch {
    // Ignore storage errors gracefully.
  }
};
</script>

<template>
  <Alert
    v-if="!dismissed"
    class="mb-4 rounded-2xl border-border/70 bg-card pr-4 pl-10 shadow-xs sm:hidden"
  >
    <AlertTitle class="text-xs font-bold text-foreground">
      {{ props.title }}
    </AlertTitle>
    <AlertDescription class="mt-0.5 text-[11px] leading-5 text-muted-foreground">
      {{ props.description }}
    </AlertDescription>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      class="absolute top-2.5 left-2.5 size-7 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
      aria-label="بستن راهنما"
      @click="dismiss"
    >
      <icon-close class="size-3.5" aria-hidden="true" />
    </Button>
  </Alert>
</template>
