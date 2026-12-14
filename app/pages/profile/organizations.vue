<template>
  <div class="px-3! pb-4">
    <div class="flex items-center gap-2 mt-2 mb-3">
      <NuxtLink
        to="/profile"
        class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] text-foreground hover:bg-accent/50 transition-colors"
      >
        <icon-arrow-right class="size-3.5" />
        <span>پروفایل</span>
      </NuxtLink>
      <h1 class="text-[13px] font-bold">سازمان‌ها</h1>
    </div>

    <view-profile-organization />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ["auth"],
});
</script>
