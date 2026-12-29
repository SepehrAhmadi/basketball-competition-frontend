<script setup lang="ts">
import { computed } from "vue";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import type { OrganizerMemberItem } from "~/store/organizer/members/state";

const props = withDefaults(
  defineProps<{
    member: OrganizerMemberItem;
    isSelf: boolean;
    canManage: boolean;
    canTransferOwnership: boolean;
    isSuspended: boolean;
    busy?: boolean;
  }>(),
  {
    busy: false,
  },
);

const emit = defineEmits<{
  (e: "open-access", member: OrganizerMemberItem): void;
  (e: "toggle-status", member: OrganizerMemberItem): void;
  (e: "remove", member: OrganizerMemberItem): void;
  (e: "transfer-ownership", member: OrganizerMemberItem): void;
  (e: "leave"): void;
}>();

const initial = computed(() => {
  const trimmed = props.member.user.fullName?.trim();
  return trimmed ? trimmed.charAt(0) : "ک";
});

const previewRoles = computed(() => props.member.roles.slice(0, 5));
const extraRolesCount = computed(() => Math.max(0, props.member.roles.length - 5));
const showMenu = computed(
  () => props.canManage || props.canTransferOwnership,
);
</script>

<template>
  <Card
    class="flex flex-col gap-0 rounded-4xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex flex-col gap-3 p-5">
      <!-- Top Row: Avatar + Name/Phone (start) & Status Badge (end) -->
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <Avatar class="size-12 shrink-0 rounded-2xl border border-border/60">
            <AvatarImage
              v-if="member.user.avatarUrl"
              :src="member.user.avatarUrl"
              :alt="member.user.fullName"
            />
            <AvatarFallback
              class="rounded-2xl bg-primary/10 text-sm font-bold text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              {{ initial }}
            </AvatarFallback>
          </Avatar>

          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <h3 class="truncate text-sm font-bold text-foreground">
                {{ member.user.fullName }}
              </h3>
              <Badge
                v-if="member.isOwner"
                class="h-5 rounded-full bg-primary px-2 text-[10px] font-semibold text-white"
              >
                مالک
              </Badge>
              <Badge
                v-if="isSelf"
                variant="secondary"
                class="h-5 rounded-full px-2 text-[10px] font-medium"
              >
                شما
              </Badge>
            </div>

            <span class="w-fit text-xs text-muted-foreground" dir="ltr">
              {{ member.user.phone }}
            </span>
          </div>
        </div>

        <Badge
          v-if="member.status === 'ACTIVE'"
          variant="secondary"
          class="h-5 shrink-0 rounded-full bg-emerald-100 px-2.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          فعال
        </Badge>
        <Badge
          v-else
          variant="secondary"
          class="h-5 shrink-0 rounded-full bg-amber-100 px-2.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
        >
          معلق
        </Badge>
      </div>

      <!-- Bottom Row: Roles (start, wraps) opposite Actions (end, vertically centered) -->
      <div
        class="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5"
      >
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <Badge
            v-if="member.isOwner"
            variant="outline"
            class="rounded-full border-primary/30 bg-primary/5 px-2.5 py-0.5 text-[10.5px] font-medium text-primary dark:text-sky-300"
          >
            دسترسی کامل مالک
          </Badge>

          <template v-else-if="previewRoles.length > 0">
            <Badge
              v-for="role in previewRoles"
              :key="role.id"
              variant="outline"
              class="rounded-full border-border/80 bg-muted/40 px-2.5 py-0.5 text-[10.5px] font-medium text-foreground/90"
            >
              {{ role.name }}
            </Badge>
            <Badge
              v-if="extraRolesCount > 0"
              variant="secondary"
              class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            >
              +{{ extraRolesCount }}
            </Badge>
            <span class="text-[10.5px] text-muted-foreground">
              · {{ member.permissions.length }} دسترسی
            </span>
          </template>

          <span v-else class="text-[11px] text-muted-foreground">
            بدون نقش اختصاصی
          </span>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="h-8 cursor-pointer gap-1.5 rounded-full px-4 text-xs"
            @click="emit('open-access', member)"
          >
            <icon-shield-check class="size-3.5" aria-hidden="true" />
            <span>دسترسی‌ها</span>
          </Button>

          <DropdownMenu v-if="showMenu" dir="rtl">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="busy"
                class="size-8 shrink-0 cursor-pointer rounded-full"
                aria-label="عملیات همکار"
              >
                <Spinner v-if="busy" class="size-3.5" />
                <icon-more-horizental v-else class="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" class="w-48 rounded-2xl p-1.5">
              <DropdownMenuItem
                v-if="canManage"
                class="cursor-pointer gap-2 rounded-xl px-2.5 py-2 text-xs"
                @select="emit('toggle-status', member)"
              >
                <icon-refresh class="size-3.5 shrink-0" aria-hidden="true" />
                <span>{{ member.status === "ACTIVE" ? "تعلیق عضویت" : "فعال‌سازی مجدد" }}</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                v-if="canTransferOwnership"
                class="cursor-pointer gap-2 rounded-xl px-2.5 py-2 text-xs"
                @select="emit('transfer-ownership', member)"
              >
                <icon-shield-check class="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>انتقال مالکیت</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator v-if="canManage && canTransferOwnership" />

              <DropdownMenuItem
                v-if="canManage"
                class="cursor-pointer gap-2 rounded-xl px-2.5 py-2 text-xs text-destructive focus:bg-destructive/10 focus:text-destructive"
                @select="emit('remove', member)"
              >
                <icon-trash class="size-3.5 shrink-0" aria-hidden="true" />
                <span>حذف از برگزارکننده</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            v-else-if="isSelf && !member.isOwner"
            type="button"
            variant="outline"
            size="sm"
            :disabled="busy || isSuspended"
            class="h-8 shrink-0 cursor-pointer gap-1 rounded-full border-destructive/30 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="emit('leave')"
          >
            <Spinner v-if="busy" class="size-3.5" />
            <icon-logout v-else class="size-3.5" aria-hidden="true" />
            <span>خروج</span>
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
