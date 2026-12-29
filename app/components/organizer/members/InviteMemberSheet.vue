<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { OrganizerRoleItem } from "~/store/organizer/roles/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    rolesCatalog: OrganizerRoleItem[];
    rolesLoading?: boolean;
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
  (
    e: "submit",
    payload: { phone: string; roleIds: number[]; note?: string },
  ): void;
}>();

const phone = ref("");
const note = ref("");
const roleSearch = ref("");
const selectedRoleIds = ref<number[]>([]);
const phoneError = ref("");
const rolesError = ref("");

const normalizeDigits = (raw: string): string =>
  raw
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\s+/g, "")
    .trim();

const filteredRoles = computed(() => {
  const q = roleSearch.value.trim().toLowerCase();
  if (!q) return props.rolesCatalog;
  return props.rolesCatalog.filter(
    (role) =>
      role.name.toLowerCase().includes(q) ||
      (role.description ?? "").toLowerCase().includes(q),
  );
});

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      phone.value = "";
      note.value = "";
      roleSearch.value = "";
      selectedRoleIds.value = [];
      phoneError.value = "";
      rolesError.value = "";
    }
  },
);

watch(phone, () => {
  if (phoneError.value) phoneError.value = "";
});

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

const handleSubmit = () => {
  if (props.submitting) return;
  const normalizedPhone = normalizeDigits(phone.value);
  let valid = true;

  if (!/^09\d{9}$/.test(normalizedPhone)) {
    phoneError.value = "شماره موبایل معتبر ایران وارد کنید (مثال: 09123456789).";
    valid = false;
  }

  if (selectedRoleIds.value.length === 0) {
    rolesError.value = "انتخاب حداقل یک نقش برای دعوت‌نامه الزامی است.";
    valid = false;
  }

  if (!valid) return;

  const trimmedNote = note.value.trim();
  emit("submit", {
    phone: normalizedPhone,
    roleIds: [...selectedRoleIds.value],
    ...(trimmedNote ? { note: trimmedNote } : {}),
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    title="دعوت همکار جدید"
    description="کاربر دعوت‌شده پس از تایید دعوت‌نامه در بخش درخواست‌های پروفایل خود به تیم برگزارکننده اضافه می‌شود."
    sheet-content-class="w-full sm:max-w-lg p-0 gap-0"
    drawer-content-class="h-[90vh] max-h-[90vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <form
      id="invite-organizer-member-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Phone -->
      <div class="flex flex-col gap-1.5">
        <Label for="invite-member-phone" class="text-xs font-semibold">
          شماره موبایل کاربر
          <span class="text-destructive">*</span>
        </Label>
        <Input
          id="invite-member-phone"
          v-model="phone"
          type="tel"
          dir="ltr"
          inputmode="numeric"
          maxlength="11"
          placeholder="09123456789"
          :disabled="submitting"
          class="h-10 rounded-xl text-left text-xs"
          :aria-invalid="Boolean(phoneError)"
        />
        <p v-if="phoneError" class="text-[11px] text-destructive">
          {{ phoneError }}
        </p>
      </div>

      <!-- Roles -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <Label class="text-xs font-semibold">
            نقش‌های پیشنهادی
            <span class="text-destructive">*</span>
          </Label>
          <Badge variant="secondary" class="rounded-full px-2.5 py-0.5 text-[10px]">
            {{ selectedRoleIds.length }} انتخاب‌شده
          </Badge>
        </div>

        <div class="relative">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="roleSearch"
            type="text"
            placeholder="جستجوی نقش..."
            class="h-9 rounded-xl pr-9 pl-8 text-xs"
          />
          <button
            v-if="roleSearch"
            type="button"
            class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:text-foreground"
            aria-label="پاک کردن جستجو"
            @click="roleSearch = ''"
          >
            <icon-close class="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <p v-if="rolesError" class="text-[11px] text-destructive">
          {{ rolesError }}
        </p>

        <div v-if="rolesLoading" class="flex flex-col gap-2" aria-hidden="true">
          <Skeleton v-for="n in 3" :key="n" class="h-14 w-full rounded-2xl" />
        </div>

        <div
          v-else-if="filteredRoles.length === 0"
          class="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground"
        >
          نقشی یافت نشد.
        </div>

        <div v-else class="flex flex-col gap-2">
          <label
            v-for="role in filteredRoles"
            :key="role.id"
            class="flex items-start gap-3 rounded-2xl border p-3 transition-colors"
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
                  <Badge variant="secondary" class="rounded-full px-2 py-0.5 text-[10px]">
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
      </div>

      <!-- Optional Note -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <Label for="invite-member-note" class="text-xs font-semibold">
            یادداشت (اختیاری)
          </Label>
          <span class="text-[10px] text-muted-foreground">
            {{ note.length }} / 500
          </span>
        </div>
        <Textarea
          id="invite-member-note"
          v-model="note"
          :maxlength="500"
          :disabled="submitting"
          rows="2"
          placeholder="پیام کوتاه برای کاربر دعوت‌شده..."
          class="min-h-18 resize-none rounded-xl text-xs"
        />
      </div>
    </form>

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
          type="submit"
          form="invite-organizer-member-form"
          :disabled="submitting || rolesLoading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>ارسال دعوت‌نامه</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
