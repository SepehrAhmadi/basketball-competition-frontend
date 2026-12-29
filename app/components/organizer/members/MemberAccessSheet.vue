<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
    canManage: boolean;
    canGrantRole: (role: OrganizerRoleItem) => boolean;
    submitting?: boolean;
  }>(),
  {
    rolesLoading: false,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "save-roles", payload: { memberId: number; roleIds: number[] }): void;
}>();

const step = ref<"assigned" | "catalog">("assigned");
const selectedRoleIds = ref<number[]>([]);
const search = ref("");
const rolesError = ref("");

const rolesMap = computed(() => {
  const map = new Map<number, OrganizerRoleItem>();
  for (const role of props.rolesCatalog) {
    map.set(role.id, role);
  }
  return map;
});

const assignedRoles = computed(() => {
  if (!props.member) return [];
  return props.member.roles.map((r) => {
    const full = rolesMap.value.get(r.id);
    return {
      id: r.id,
      name: r.name,
      description: full?.description ?? null,
      permissionsCount: full?.permissions.length ?? null,
    };
  });
});

const filteredCatalog = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return props.rolesCatalog;
  return props.rolesCatalog.filter(
    (role) =>
      role.name.toLowerCase().includes(q) ||
      (role.description ?? "").toLowerCase().includes(q),
  );
});

const memberInitial = computed(() => {
  const trimmed = props.member?.user.fullName?.trim();
  return trimmed ? trimmed.charAt(0) : "ک";
});

const sheetTitle = computed(() =>
  step.value === "assigned"
    ? "نقش‌ها و دسترسی‌های همکار"
    : "کاتالوگ نقش‌های برگزارکننده",
);

const sheetDescription = computed(() => {
  if (!props.member) return "";
  return step.value === "assigned"
    ? `نمای کلی نقش‌های فعلی ${props.member.user.fullName}`
    : `نقش‌های مورد نظر برای ${props.member.user.fullName} را انتخاب یا حذف کنید.`;
});

const resetState = () => {
  step.value = "assigned";
  search.value = "";
  rolesError.value = "";
  selectedRoleIds.value = props.member
    ? props.member.roles.map((r) => r.id)
    : [];
};

watch(
  () => [props.open, props.member?.id] as const,
  ([isOpen]) => {
    if (isOpen) {
      resetState();
    }
  },
  { immediate: true },
);

const openCatalogStep = () => {
  rolesError.value = "";
  search.value = "";
  selectedRoleIds.value = props.member
    ? props.member.roles.map((r) => r.id)
    : [];
  step.value = "catalog";
};

const toggleRole = (
  role: OrganizerRoleItem,
  checked: boolean | "indeterminate",
) => {
  if (!props.canGrantRole(role)) return;
  const next = new Set(selectedRoleIds.value);
  if (checked === true) {
    next.add(role.id);
  } else {
    next.delete(role.id);
  }
  selectedRoleIds.value = [...next];
  if (rolesError.value && selectedRoleIds.value.length > 0) {
    rolesError.value = "";
  }
};

const handleSave = () => {
  if (!props.member || props.submitting) return;
  if (selectedRoleIds.value.length === 0) {
    rolesError.value = "انتخاب حداقل یک نقش برای همکار الزامی است.";
    return;
  }
  emit("save-roles", {
    memberId: props.member.id,
    roleIds: [...selectedRoleIds.value],
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-lg p-0 gap-0"
    drawer-content-class="h-[88vh] max-h-[88vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div v-if="member" class="flex flex-col gap-4 overflow-y-auto px-5 py-4">
      <!-- Member Header Box -->
      <div
        class="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/35 p-3.5"
      >
        <Avatar class="size-12 shrink-0 rounded-2xl border border-border/60">
          <AvatarImage
            v-if="member.user.avatarUrl"
            :src="member.user.avatarUrl"
            :alt="member.user.fullName"
          />
          <AvatarFallback
            class="rounded-2xl bg-primary/10 text-sm font-bold text-primary dark:bg-primary/20 dark:text-sky-300"
          >
            {{ memberInitial }}
          </AvatarFallback>
        </Avatar>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="truncate text-sm font-bold text-foreground">
              {{ member.user.fullName }}
            </span>
            <Badge
              v-if="member.isOwner"
              class="h-4.5 rounded-full bg-primary px-2 text-[9.5px] font-semibold text-white"
            >
              مالک
            </Badge>
          </div>
          <div class="mt-0.5 flex flex-wrap items-center gap-2">
            <span class="text-xs text-muted-foreground" dir="ltr">
              {{ member.user.phone }}
            </span>
            <Badge
              v-if="member.status === 'ACTIVE'"
              variant="secondary"
              class="h-4 rounded-full bg-emerald-100 px-1.5 text-[9.5px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              فعال
            </Badge>
            <Badge
              v-else
              variant="secondary"
              class="h-4 rounded-full bg-amber-100 px-1.5 text-[9.5px] text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            >
              معلق
            </Badge>
          </div>
        </div>
      </div>

      <!-- STEP 1: Assigned Roles -->
      <template v-if="step === 'assigned'">
        <Alert
          v-if="member.isOwner"
          class="rounded-2xl border-primary/25 bg-primary/5 dark:bg-primary/10"
        >
          <AlertDescription class="text-xs leading-6 text-foreground/90">
            مالک برگزارکننده به‌صورت خودکار به تمام بخش‌ها، نقش‌ها، همکاران،
            مسابقات و گزارش‌های این فضای کاری دسترسی کامل دارد.
          </AlertDescription>
        </Alert>

        <template v-else>
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-bold text-foreground">نقش‌های فعلی</h4>
            <Badge variant="secondary" class="rounded-full px-2.5 py-0.5 text-[10.5px]">
              {{ member.permissions.length }} دسترسی فعال
            </Badge>
          </div>

          <div
            v-if="assignedRoles.length === 0"
            class="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground"
          >
            هیچ نقشی برای این همکار ثبت نشده است.
          </div>

          <div v-else class="flex flex-col gap-2.5">
            <div
              v-for="role in assignedRoles"
              :key="role.id"
              class="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-3.5"
            >
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
              >
                <icon-shield-check class="size-4.5" aria-hidden="true" />
              </div>

              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-foreground">
                    {{ role.name }}
                  </span>
                  <Badge
                    v-if="role.permissionsCount !== null"
                    variant="secondary"
                    class="rounded-full px-2 py-0.5 text-[10px]"
                  >
                    {{ role.permissionsCount }} دسترسی
                  </Badge>
                </div>
                <p
                  v-if="role.description"
                  class="mt-1 text-[11px] leading-5 text-muted-foreground"
                >
                  {{ role.description }}
                </p>
              </div>
            </div>
          </div>

          <Alert
            v-if="!canManage"
            class="rounded-2xl border-border/70 bg-muted/30 py-2.5"
          >
            <AlertDescription class="text-[11px] leading-5 text-muted-foreground">
              نقش‌های این همکار به‌صورت فقط‌خواندنی نمایش داده می‌شوند.
            </AlertDescription>
          </Alert>
        </template>
      </template>

      <!-- STEP 2: Roles Catalog -->
      <template v-else>
        <div class="flex items-center justify-between gap-2">
          <div class="relative flex-1">
            <icon-search
              class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              v-model="search"
              type="text"
              placeholder="جستجو در کاتالوگ نقش‌ها..."
              class="h-9 rounded-xl pr-9 pl-8 text-xs"
            />
            <button
              v-if="search"
              type="button"
              class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              aria-label="پاک کردن جستجو"
              @click="search = ''"
            >
              <icon-close class="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <Badge variant="secondary" class="shrink-0 rounded-full px-2.5 py-1 text-[10.5px]">
            {{ selectedRoleIds.length }} انتخاب‌شده
          </Badge>
        </div>

        <p v-if="rolesError" class="text-[11px] text-destructive">
          {{ rolesError }}
        </p>

        <div v-if="rolesLoading" class="flex flex-col gap-2.5" aria-hidden="true">
          <Skeleton v-for="n in 4" :key="n" class="h-16 w-full rounded-2xl" />
        </div>

        <div
          v-else-if="filteredCatalog.length === 0"
          class="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground"
        >
          نقشی مطابق با جستجو یافت نشد.
        </div>

        <div v-else class="flex flex-col gap-2">
          <label
            v-for="role in filteredCatalog"
            :key="role.id"
            class="flex items-start gap-3 rounded-2xl border p-3.5 transition-colors"
            :class="[
              selectedRoleIds.includes(role.id)
                ? 'border-primary/40 bg-primary/5 dark:bg-primary/10'
                : 'border-border/70 bg-card hover:bg-muted/40',
              !canGrantRole(role) || submitting
                ? 'cursor-not-allowed opacity-70'
                : 'cursor-pointer',
            ]"
          >
            <Checkbox
              :model-value="selectedRoleIds.includes(role.id)"
              :disabled="!canGrantRole(role) || submitting"
              class="mt-0.5"
              @update:model-value="(val) => toggleRole(role, val)"
            />

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <span class="text-xs font-bold text-foreground">
                  {{ role.name }}
                </span>
                <div class="flex items-center gap-1">
                  <Badge
                    variant="secondary"
                    class="rounded-full px-2 py-0.5 text-[10px]"
                  >
                    {{ role.permissions.length }} دسترسی
                  </Badge>
                  <Badge
                    v-if="!canGrantRole(role)"
                    variant="outline"
                    class="rounded-full border-amber-300/80 px-1.5 py-0.5 text-[9.5px] text-amber-700 dark:border-amber-800 dark:text-amber-300"
                  >
                    خارج از دسترسی شما
                  </Badge>
                </div>
              </div>
              <p
                v-if="role.description"
                class="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground"
              >
                {{ role.description }}
              </p>
            </div>
          </label>
        </div>
      </template>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2 px-1">
        <template v-if="step === 'assigned'">
          <Button
            type="button"
            variant="outline"
            class="cursor-pointer rounded-full px-5 text-xs"
            @click="emit('update:open', false)"
          >
            بستن
          </Button>
          <Button
            v-if="canManage"
            type="button"
            class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
            @click="openCatalogStep"
          >
            <icon-edit class="size-3.5" aria-hidden="true" />
            <span>تغییر نقش‌ها</span>
          </Button>
        </template>

        <template v-else>
          <Button
            type="button"
            variant="outline"
            :disabled="submitting"
            class="cursor-pointer gap-1 rounded-full px-5 text-xs"
            @click="step = 'assigned'"
          >
            <icon-arrow-right class="size-3.5" aria-hidden="true" />
            <span>بازگشت</span>
          </Button>
          <Button
            type="button"
            :disabled="submitting || rolesLoading"
            class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
            @click="handleSave"
          >
            <Spinner v-if="submitting" class="size-3.5" />
            <span>ذخیره نقش‌ها</span>
          </Button>
        </template>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
