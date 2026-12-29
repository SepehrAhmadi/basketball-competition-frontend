<template>
  <div class="px-3! pb-4">
    <div v-if="isPwaStandalone" class="flex items-center mt-2 mb-3">
      <NuxtLink
        to="/profile"
        class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] text-foreground hover:bg-accent/50 transition-colors"
      >
        <icon-arrow-right class="size-3.5" />
        <span>بازگشت</span>
      </NuxtLink>
    </div>

    <view-profile-organization />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ["auth", "profile-layout"],
});

const { isPwaStandalone } = useViewport();
</script>
