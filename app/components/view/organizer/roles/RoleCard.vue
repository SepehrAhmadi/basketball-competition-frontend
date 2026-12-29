<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { OrganizerRoleItem } from "~/store/organizer/roles/state";

const props = withDefaults(
  defineProps<{
    role: OrganizerRoleItem;
    permissionLabelMap: Readonly<Record<string, string>>;
    canManage: boolean;
    hasManagePermission: boolean;
    isSuspended: boolean;
    deleting?: boolean;
  }>(),
  {
    deleting: false,
  },
);

const emit = defineEmits<{
  (e: "view", role: OrganizerRoleItem): void;
  (e: "edit", role: OrganizerRoleItem): void;
  (e: "delete", role: OrganizerRoleItem): void;
}>();

const isInUse = computed(
  () => props.role.membersCount > 0 || props.role.pendingInvitesCount > 0,
);

const previewPermissions = computed(() =>
  props.role.permissions.slice(0, 5).map((code) => ({
    code,
    label: props.permissionLabelMap[code] ?? code,
  })),
);

const extraPermissionsCount = computed(() =>
  Math.max(0, props.role.permissions.length - 5),
);
</script>

<template>
  <Card
    class="flex flex-col gap-0 rounded-4xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex flex-col gap-1 p-5">
      <div class="flex flex-col gap-2">
        <!-- Header -->
        <div class="flex items-start justify-between gap-2.5">
          <div class="flex min-w-0 items-center gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-shield-check class="size-5" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <h3 class="truncate text-sm font-bold text-foreground">
                {{ role.name }}
              </h3>
              <p class="mt-0.5 text-[10.5px] text-muted-foreground">
                {{ role.permissions.length }} دسترسی فعال
              </p>
            </div>
          </div>

          <Tooltip v-if="hasManagePermission && !canManage && !isSuspended">
            <TooltipTrigger as-child>
              <span
                class="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                aria-label="خارج از سطح دسترسی شما"
              >
                <icon-lock class="size-3.5" aria-hidden="true" />
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              این نقش دارای دسترسی‌هایی بالاتر از سطح شما است.
            </TooltipContent>
          </Tooltip>
        </div>

        <!-- Description -->
        <p class="line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">
          {{ role.description || "بدون توضیحات" }}
        </p>

        <!-- Stats Pills -->
        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="secondary"
            class="gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
          >
            <icon-users class="size-3" aria-hidden="true" />
            <span>{{ role.membersCount }} همکار</span>
          </Badge>

          <Badge
            v-if="role.pendingInvitesCount > 0"
            variant="secondary"
            class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            {{ role.pendingInvitesCount }} دعوت در انتظار
          </Badge>
        </div>

        <!-- Permission Preview Chips -->
        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            v-for="perm in previewPermissions"
            :key="perm.code"
            variant="outline"
            class="max-w-full truncate rounded-full border-border/80 bg-muted/40 px-2.5 py-0.5 text-[10px] font-normal text-foreground/85"
          >
            <span class="truncate">{{ perm.label }}</span>
          </Badge>
          <Badge
            v-if="extraPermissionsCount > 0"
            variant="secondary"
            class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
          >
            +{{ extraPermissionsCount }} مورد دیگر
          </Badge>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="flex items-center justify-between gap-2 border-t border-border/60 pt-1.5">
        <template v-if="canManage">
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="h-8 flex-1 cursor-pointer gap-1.5 rounded-full text-xs"
            @click="emit('edit', role)"
          >
            <icon-edit class="size-3.5" aria-hidden="true" />
            <span>ویرایش</span>
          </Button>

          <Tooltip v-if="isInUse">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled
                  class="h-8 gap-1 rounded-full border-destructive/30 px-3 text-xs text-destructive/60"
                >
                  <icon-trash class="size-3.5" aria-hidden="true" />
                  <span>حذف</span>
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              این نقش به همکاران یا دعوت‌نامه‌های فعال اختصاص دارد.
            </TooltipContent>
          </Tooltip>

          <Button
            v-else
            type="button"
            variant="outline"
            size="sm"
            :disabled="deleting"
            class="h-8 cursor-pointer gap-1 rounded-full border-destructive/30 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="emit('delete', role)"
          >
            <Spinner v-if="deleting" class="size-3.5" />
            <icon-trash v-else class="size-3.5" aria-hidden="true" />
            <span>حذف</span>
          </Button>
        </template>

        <Button
          v-else
          type="button"
          variant="outline"
          size="sm"
          class="h-8 w-full cursor-pointer gap-1.5 rounded-full text-xs"
          @click="emit('view', role)"
        >
          <icon-view class="size-3.5" aria-hidden="true" />
          <span>مشاهده دسترسی‌ها</span>
        </Button>
      </div>
    </CardContent>
  </Card>
</template>
