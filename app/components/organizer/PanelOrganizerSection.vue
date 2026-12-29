<script setup lang="ts">
import { onMounted } from "vue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import WorkspaceSwitcher from "./WorkspaceSwitcher.vue";

const route = useRoute();
const workspaceStore = useOrganizerWorkspaceStore();
const { setOpenMobile } = useSidebar();

const isActive = (to: string) =>
  route.path === to || route.path.startsWith(`${to}/`);

const closeMobile = () => {
  setOpenMobile(false);
};

onMounted(() => {
  if (!workspaceStore.loaded && !workspaceStore.loading) {
    void workspaceStore.fetchMyWorkspaces();
  }
});
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel class="gap-1.5">
      <icon-cup class="size-3.5 shrink-0" aria-hidden="true" />
      <span>برگزاری مسابقات</span>
    </SidebarGroupLabel>
    <SidebarGroupContent>
      <div
        v-if="workspaceStore.loading && !workspaceStore.loaded"
        class="flex flex-col gap-2 px-1 group-data-[collapsible=icon]:hidden"
        aria-hidden="true"
      >
        <Skeleton class="h-13 w-full rounded-2xl" />
        <Skeleton class="h-9 w-full rounded-xl" />
      </div>

      <template v-else-if="!workspaceStore.hasWorkspaces">
        <div
          class="mx-1 flex flex-col gap-2.5 rounded-3xl border border-border/70 bg-card p-3.5 shadow-xs group-data-[collapsible=icon]:hidden"
        >
          <div class="text-xs font-bold text-foreground">
            برگزارکننده مسابقات هستید؟
          </div>
          <p class="text-[11px] leading-5 text-muted-foreground">
            لیگ‌ها، زمان‌بندی، تیم‌ها و آمار مسابقات خود را یکپارچه مدیریت کنید.
          </p>
          <Button
            as-child
            size="sm"
            class="w-full rounded-full bg-primary text-xs font-semibold text-white hover:bg-primary/90"
          >
            <NuxtLink to="/panel/organizer/onboarding" @click="closeMobile">
              راه‌اندازی پنل برگزارکننده
            </NuxtLink>
          </Button>
        </div>

        <SidebarMenu class="hidden group-data-[collapsible=icon]:flex">
          <SidebarMenuItem>
            <SidebarMenuButton
              as-child
              tooltip="راه‌اندازی پنل برگزارکننده"
              class="rounded-xl text-xs"
            >
              <NuxtLink to="/panel/organizer/onboarding" @click="closeMobile">
                <icon-plus class="size-4 shrink-0" aria-hidden="true" />
                <span>راه‌اندازی پنل برگزارکننده</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </template>

      <template v-else>
        <div class="mb-2 px-1 group-data-[collapsible=icon]:px-0">
          <WorkspaceSwitcher />
        </div>

        <div
          v-if="workspaceStore.activeWorkspace?.status === 'SUSPENDED'"
          class="mx-1 mb-2 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-2.5 text-[11px] leading-5 text-amber-800 group-data-[collapsible=icon]:hidden dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          این برگزارکننده در حالت تعلیق قرار دارد.
        </div>

        <div
          v-if="!workspaceStore.canCreateMore"
          class="mx-1 mb-2 rounded-2xl border border-border/70 bg-muted/50 px-3 py-2 text-[10.5px] text-muted-foreground group-data-[collapsible=icon]:hidden"
        >
          سقف مجاز ساخت ۵ برگزارکننده تکمیل شده است.
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              as-child
              tooltip="تنظیمات برگزارکننده"
              :is-active="isActive('/panel/organizer/settings')"
              :class="
                cn(
                  'rounded-xl text-xs transition-colors',
                  isActive('/panel/organizer/settings') &&
                    'bg-primary! font-semibold text-white! shadow-xs hover:bg-primary/95! hover:text-white!',
                )
              "
            >
              <NuxtLink to="/panel/organizer/settings" @click="closeMobile">
                <icon-settings class="size-4 shrink-0" aria-hidden="true" />
                <span>تنظیمات برگزارکننده</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem v-if="workspaceStore.canCreateMore">
            <SidebarMenuButton
              as-child
              tooltip="ساخت برگزارکننده جدید"
              :is-active="isActive('/panel/organizer/onboarding')"
              :class="
                cn(
                  'rounded-xl text-xs transition-colors',
                  isActive('/panel/organizer/onboarding') &&
                    'bg-primary! font-semibold text-white! shadow-xs hover:bg-primary/95! hover:text-white!',
                )
              "
            >
              <NuxtLink to="/panel/organizer/onboarding" @click="closeMobile">
                <icon-plus class="size-4 shrink-0" aria-hidden="true" />
                <span>ساخت برگزارکننده جدید</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </template>
    </SidebarGroupContent>
  </SidebarGroup>
</template>
