<template>
  <footer
    class="hidden lg:block relative z-10 mt-12 border-t border-border/60 bg-card/70 backdrop-blur-sm"
  >
    <div
      class="mx-auto max-w-[1440px] px-6 py-5 text-center text-xs text-muted-foreground lg:px-8"
    >
      © {{ currentYear }} تمامی حقوق این وب‌سایت محفوظ است.
    </div>
  </footer>
</template>

<script setup lang="ts">
const currentYear = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
}).format(new Date());
</script>
