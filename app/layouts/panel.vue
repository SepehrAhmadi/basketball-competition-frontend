<script setup lang="ts">
import { useMediaQuery } from "@vueuse/core";
import { computed, onMounted, ref, watch } from "vue";
import PanelHeader from "@/components/layout/PanelHeader.vue";
import PanelSidebarContent from "@/components/layout/PanelSidebarContent.vue";
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";

const route = useRoute();
const { initTheme } = useTheme();
// Match SIDEBAR_MOBILE_BREAKPOINT (768px) in ui/sidebar/utils.ts:
// Sidebar.vue uses logical `start-0` for side="left" (physical RIGHT in RTL),
// while SheetContent.vue uses physical `right-0` for side="right".
const isMobileSidebar = useMediaQuery("(max-width: 767px)", { ssrWidth: 390 });
const sidebarSide = computed(() => (isMobileSidebar.value ? "right" : "left"));

const insetRef = ref<InstanceType<typeof SidebarInset> | null>(null);

watch(
  () => route.path,
  () => {
    const el = insetRef.value?.$el as HTMLElement | undefined;
    if (el) {
      el.scrollTop = 0;
    }
  },
);

onMounted(() => {
  initTheme();
});
</script>

<template>
  <div class="h-svh w-full overflow-hidden">
    <SidebarProvider
      class="relative h-svh min-h-0 overflow-hidden bg-background"
    >
      <Sidebar
        :side="sidebarSide"
        collapsible="icon"
        class="border-sidebar-border"
      >
        <PanelSidebarContent />
      </Sidebar>

      <SidebarInset
        ref="insetRef"
        dir="rtl"
        class="relative h-svh min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-background"
      >
        <div
          aria-hidden="true"
          class="app-ambient-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-52"
        />

        <PanelHeader />

        <div
          class="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-5 lg:px-8 lg:py-6"
        >
          <slot />
        </div>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
