<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import type { OrganizerMemberItem } from "~/store/organizer/members/state";
import type { OrganizerRoleItem } from "~/store/organizer/roles/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    member: OrganizerMemberItem | null;
    rolesCatalog: OrganizerRoleItem[];
    rolesLoading?: boolean;
    submitting?: boolean;
  }>(),
  {
    rolesLoading: false,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (
    e: "confirm",
    payload: { memberId: number; previousOwnerRoleIds?: number[] },
  ): void;
}>();

const previousOwnerRoleIds = ref<number[]>([]);
const confirmed = ref(false);

const memberInitial = computed(() => {
  const trimmed = props.member?.user.fullName?.trim();
  return trimmed ? trimmed.charAt(0) : "ک";
});

watch(
  () => [props.open, props.member?.id] as const,
  ([isOpen]) => {
    if (isOpen) {
      previousOwnerRoleIds.value = [];
      confirmed.value = false;
    }
  },
);

const toggleRole = (roleId: number, checked: boolean | "indeterminate") => {
  const next = new Set(previousOwnerRoleIds.value);
  if (checked === true) {
    next.add(roleId);
  } else {
    next.delete(roleId);
  }
  previousOwnerRoleIds.value = [...next];
};

const handleConfirm = () => {
  if (!props.member || !confirmed.value || props.submitting) return;
  emit("confirm", {
    memberId: props.member.id,
    previousOwnerRoleIds: [...previousOwnerRoleIds.value],
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    title="انتقال مالکیت برگزارکننده"
    description="این عملیات غیرقابل بازگشت است و دسترسی مالکیت را به همکار انتخاب‌شده منتقل می‌کند."
    sheet-content-class="w-full sm:max-w-lg p-0 gap-0"
    drawer-content-class="h-[88vh] max-h-[88vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div v-if="member" class="flex flex-col gap-4 overflow-y-auto px-5 py-4">
      <Alert
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          هشدار مهم
        </AlertTitle>
        <AlertDescription
          class="text-[11px] leading-5 text-amber-800 dark:text-amber-300"
        >
          پس از انتقال مالکیت، شما دیگر مالک این برگزارکننده نخواهید بود و تنها
          بر اساس نقش‌هایی که در زیر انتخاب می‌کنید به آن دسترسی خواهید داشت.
        </AlertDescription>
      </Alert>

      <!-- Target Member Card -->
      <div
        class="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/35 p-3.5"
      >
        <Avatar class="size-11 shrink-0 rounded-2xl border border-border/60">
          <AvatarImage
            v-if="member.user.avatarUrl"
            :src="member.user.avatarUrl"
            :alt="member.user.fullName"
          />
          <AvatarFallback
            class="rounded-2xl bg-primary/10 text-xs font-bold text-primary dark:bg-primary/20 dark:text-sky-300"
          >
            {{ memberInitial }}
          </AvatarFallback>
        </Avatar>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-foreground">
            مالک جدید: {{ member.user.fullName }}
          </div>
          <div class="mt-0.5 text-[11px] text-muted-foreground" dir="ltr">
            {{ member.user.phone }}
          </div>
        </div>
      </div>

      <!-- Optional Roles for Previous Owner -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <Label class="text-xs font-semibold">
            نقش‌های شما پس از انتقال (اختیاری)
          </Label>
          <Badge variant="secondary" class="rounded-full px-2 py-0.5 text-[10px]">
            {{ previousOwnerRoleIds.length }} نقش
          </Badge>
        </div>

        <div v-if="rolesLoading" class="flex flex-col gap-2" aria-hidden="true">
          <Skeleton v-for="n in 3" :key="n" class="h-12 w-full rounded-xl" />
        </div>

        <div v-else class="flex flex-col gap-2">
          <label
            v-for="role in rolesCatalog"
            :key="role.id"
            class="flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-3 transition-colors"
            :class="
              previousOwnerRoleIds.includes(role.id)
                ? 'border-primary/40 bg-primary/5 dark:bg-primary/10'
                : 'border-border/70 bg-card hover:bg-muted/40'
            "
          >
            <div class="flex items-center gap-2.5">
              <Checkbox
                :model-value="previousOwnerRoleIds.includes(role.id)"
                :disabled="submitting"
                @update:model-value="(val) => toggleRole(role.id, val)"
              />
              <span class="text-xs font-medium text-foreground">
                {{ role.name }}
              </span>
            </div>
            <span class="text-[10.5px] text-muted-foreground">
              {{ role.permissions.length }} دسترسی
            </span>
          </label>
        </div>
      </div>

      <!-- Confirmation Checkbox -->
      <label
        class="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 p-3.5"
      >
        <Checkbox
          :model-value="confirmed"
          :disabled="submitting"
          class="mt-0.5"
          @update:model-value="(val) => (confirmed = val === true)"
        />
        <span class="text-xs leading-5 text-foreground">
          تأیید می‌کنم که مالکیت برگزارکننده به «{{ member.user.fullName }}»
          منتقل شود.
        </span>
      </label>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2 px-1">
        <Button
          type="button"
          variant="outline"
          :disabled="submitting"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="button"
          variant="destructive"
          :disabled="!confirmed || submitting"
          class="cursor-pointer gap-1.5 rounded-full px-6 text-xs font-semibold text-white"
          @click="handleConfirm"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>تأیید و انتقال مالکیت</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
