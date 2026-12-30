<script setup lang="ts">
import { computed, onMounted, watch, type Component } from "vue";
import IconCup from "~/components/icon/cup.vue";
import IconDateNumber from "~/components/icon/date-number.vue";
import IconDate from "~/components/icon/date.vue";
import IconInbox from "~/components/icon/inbox.vue";
import IconRowChart from "~/components/icon/row-chart.vue";
import IconSettings from "~/components/icon/settings.vue";
import IconShieldCheck from "~/components/icon/shield-check.vue";
import IconUsers from "~/components/icon/users.vue";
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
import {
  useOrganizerPermission,
  type OrganizerPermission,
} from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerRegistrationRequestsStore } from "~/store/organizer/registration-requests";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import WorkspaceSwitcher from "./WorkspaceSwitcher.vue";

interface OrganizerNavItem {
  key:
    | "settings"
    | "roles"
    | "members"
    | "seasons"
    | "age-category-cutoffs"
    | "league-series"
    | "leagues"
    | "registration-requests"
    | "competition";
  to: string;
  label: string;
  icon: Component;
  permissions: OrganizerPermission[];
}

const route = useRoute();
const workspaceStore = useOrganizerWorkspaceStore();
const registrationRequestsStore = useOrganizerRegistrationRequestsStore();
const { hasAnyPermission, hasPermission } = useOrganizerPermission();
const { setOpenMobile } = useSidebar();

const organizerNavItems: OrganizerNavItem[] = [
  {
    key: "settings",
    to: "/panel/organizer/settings",
    label: "تنظیمات برگزارکننده",
    icon: IconSettings,
    permissions: ["organizer.settings.view"],
  },
  {
    key: "roles",
    to: "/panel/organizer/roles",
    label: "مدیریت نقش‌ها",
    icon: IconShieldCheck,
    permissions: ["organizer.roles.view"],
  },
  {
    key: "members",
    to: "/panel/organizer/members",
    label: "مدیریت همکاران",
    icon: IconUsers,
    permissions: ["organizer.members.view"],
  },
  {
    key: "seasons",
    to: "/panel/organizer/seasons",
    label: "مدیریت فصل‌ها",
    icon: IconDate,
    permissions: ["seasons.view"],
  },
  {
    key: "age-category-cutoffs",
    to: "/panel/organizer/age-category-cutoffs",
    label: "حدنصاب‌های سنی",
    icon: IconDateNumber,
    permissions: ["age-category-cutoffs.view"],
  },
  {
    key: "league-series",
    to: "/panel/organizer/league-series",
    label: "سری لیگ‌ها",
    icon: IconCup,
    permissions: ["league-series.view"],
  },
  {
    key: "leagues",
    to: "/panel/organizer/leagues",
    label: "دوره‌های لیگ",
    icon: IconCup,
    permissions: ["leagues.view"],
  },
  {
    key: "registration-requests",
    to: "/panel/organizer/registration-requests",
    label: "درخواست‌های ثبت‌نام",
    icon: IconInbox,
    permissions: ["league-registrations.view"],
  },
  {
    key: "competition",
    to: "/panel/organizer/competition",
    label: "مدیریت مسابقات",
    icon: IconRowChart,
    permissions: ["competition.view"],
  },
];

const visibleNavItems = computed(() =>
  organizerNavItems.filter((item) => hasAnyPermission(item.permissions)),
);

const isActive = (to: string) =>
  route.path === to || route.path.startsWith(`${to}/`);

const closeMobile = () => {
  setOpenMobile(false);
};

watch(
  () => [
    workspaceStore.activeOrganizerId,
    hasPermission("league-registrations.view"),
  ] as const,
  ([organizerId, canView]) => {
    if (organizerId && canView) {
      void registrationRequestsStore.fetchSummary({ organizerId });
    } else {
      registrationRequestsStore.pendingCount = 0;
      registrationRequestsStore.summaryOrganizerId = null;
    }
  },
  { immediate: true },
);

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
          <SidebarMenuItem v-for="item in visibleNavItems" :key="item.key">
            <SidebarMenuButton
              as-child
              :tooltip="item.label"
              :is-active="isActive(item.to)"
              :class="
                cn(
                  'rounded-xl text-xs transition-colors',
                  isActive(item.to) &&
                    'bg-primary! font-semibold text-white! shadow-xs hover:bg-primary/95! hover:text-white!',
                )
              "
            >
              <NuxtLink :to="item.to" @click="closeMobile">
                <component
                  :is="item.icon"
                  class="size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{{ item.label }}</span>
                <span
                  v-if="
                    item.key === 'registration-requests' &&
                    registrationRequestsStore.pendingCount > 0
                  "
                  class="mr-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none group-data-[collapsible=icon]:hidden"
                  :class="
                    isActive(item.to)
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  "
                >
                  {{ registrationRequestsStore.pendingCount }}
                </span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </template>
    </SidebarGroupContent>
  </SidebarGroup>
</template>
