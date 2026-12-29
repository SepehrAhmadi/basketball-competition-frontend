<script setup lang="ts">
import { computed } from "vue";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type { OrganizerWorkspaceItem } from "~/store/organizer/workspace/state";

const workspaceStore = useOrganizerWorkspaceStore();
const { setOpenMobile, state, isMobile } = useSidebar();

const activeWorkspace = computed(() => workspaceStore.activeWorkspace);

const getInitial = (name?: string | null) => {
  const trimmed = name?.trim();
  return trimmed ? trimmed.charAt(0) : "ب";
};

const getRoleLabel = (ws: OrganizerWorkspaceItem) => {
  if (ws.membership.isOwner) return "مالک";
  return ws.membership.roles[0]?.name || "همکار";
};

const handleSelect = (ws: OrganizerWorkspaceItem) => {
  workspaceStore.selectWorkspace(ws.id);
  setOpenMobile(false);
};

const goToOnboarding = () => {
  setOpenMobile(false);
  navigateTo("/panel/organizer/onboarding");
};
</script>

<template>
  <DropdownMenu dir="rtl">
    <Tooltip>
      <TooltipTrigger as-child>
        <DropdownMenuTrigger as-child>
          <button
            type="button"
            class="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-2.5 py-2 text-right transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0"
            aria-label="تعویض فضای کاری برگزارکننده"
          >
            <Avatar class="size-9 shrink-0 rounded-xl border border-border/60 group-data-[collapsible=icon]:size-8">
              <AvatarImage
                v-if="activeWorkspace?.logoUrl"
                :src="activeWorkspace.logoUrl"
                :alt="activeWorkspace.name"
              />
              <AvatarFallback
                class="rounded-xl bg-primary text-xs font-bold text-white"
              >
                {{ getInitial(activeWorkspace?.name) }}
              </AvatarFallback>
            </Avatar>

            <div class="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <div class="flex items-center gap-1">
                <span class="truncate text-xs font-bold text-foreground">
                  {{ activeWorkspace?.name || "انتخاب برگزارکننده" }}
                </span>
                <icon-shield-check
                  v-if="activeWorkspace?.verificationBadge === 'OFFICIAL'"
                  class="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-label="برگزارکننده رسمی"
                />
                <icon-shield-check
                  v-else-if="activeWorkspace?.verificationBadge === 'VERIFIED'"
                  class="size-3.5 shrink-0 text-sky-600 dark:text-sky-400"
                  aria-label="برگزارکننده تاییدشده"
                />
              </div>

              <div
                v-if="activeWorkspace"
                class="mt-0.5 flex items-center gap-1.5"
              >
                <span class="truncate text-[10.5px] text-muted-foreground">
                  {{ getRoleLabel(activeWorkspace) }}
                </span>
                <Badge
                  v-if="activeWorkspace.status === 'SUSPENDED'"
                  variant="destructive"
                  class="h-4 px-1.5 text-[9.5px]"
                >
                  معلق
                </Badge>
                <Badge
                  v-else
                  variant="secondary"
                  class="h-4 bg-emerald-100 px-1.5 text-[9.5px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  فعال
                </Badge>
              </div>
            </div>

            <icon-chevron-up-down
              class="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
              aria-hidden="true"
            />
          </button>
        </DropdownMenuTrigger>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        align="center"
        :hidden="state !== 'collapsed' || isMobile"
      >
        {{ activeWorkspace?.name || "تعویض برگزارکننده" }}
      </TooltipContent>
    </Tooltip>

    <DropdownMenuContent
      dir="rtl"
      align="start"
      class="w-64 rounded-2xl p-1.5"
    >
      <DropdownMenuLabel class="px-2 py-1.5 text-[11px] text-muted-foreground">
        فضاهای کاری برگزارکننده
      </DropdownMenuLabel>

      <DropdownMenuItem
        v-for="ws in workspaceStore.workspaces"
        :key="ws.id"
        class="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2"
        @select="handleSelect(ws)"
      >
        <Avatar class="size-8 shrink-0 rounded-lg border border-border/60">
          <AvatarImage
            v-if="ws.logoUrl"
            :src="ws.logoUrl"
            :alt="ws.name"
          />
          <AvatarFallback
            class="rounded-lg bg-primary text-[11px] font-bold text-white"
          >
            {{ getInitial(ws.name) }}
          </AvatarFallback>
        </Avatar>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1">
            <span class="truncate text-xs font-semibold text-foreground">
              {{ ws.name }}
            </span>
            <span
              v-if="ws.verificationBadge === 'OFFICIAL'"
              class="shrink-0 text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400"
            >
              رسمی
            </span>
            <span
              v-else-if="ws.verificationBadge === 'VERIFIED'"
              class="shrink-0 text-[9.5px] font-medium text-sky-600 dark:text-sky-400"
            >
              تاییدشده
            </span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="truncate text-[10px] text-muted-foreground">
              {{ getRoleLabel(ws) }}
            </span>
            <Badge
              v-if="ws.status === 'SUSPENDED'"
              variant="destructive"
              class="h-4 px-1 text-[9px]"
            >
              معلق
            </Badge>
          </div>
        </div>

        <icon-check
          v-if="ws.id === activeWorkspace?.id"
          class="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem
        v-if="workspaceStore.canCreateMore"
        class="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-xs font-medium"
        @select="goToOnboarding"
      >
        <icon-plus class="size-4 shrink-0" aria-hidden="true" />
        <span>ساخت برگزارکننده جدید</span>
      </DropdownMenuItem>

      <DropdownMenuItem
        v-else
        disabled
        class="flex items-center gap-2 rounded-xl px-2 py-2 text-[11px] text-muted-foreground"
      >
        <icon-lock class="size-3.5 shrink-0" aria-hidden="true" />
        <span>سقف ۵ برگزارکننده تکمیل شده است</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
