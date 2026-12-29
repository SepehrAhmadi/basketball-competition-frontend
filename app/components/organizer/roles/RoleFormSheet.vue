<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { OrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import type {
  OrganizerPermissionCatalogGroup,
  OrganizerRoleItem,
} from "~/store/organizer/roles/state";
import PermissionMatrix from "./PermissionMatrix.vue";

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit" | "view";
    role?: OrganizerRoleItem | null;
    catalog: OrganizerPermissionCatalogGroup[];
    catalogLoading?: boolean;
    submitting?: boolean;
    isOwner?: boolean;
    actorPermissions?: ReadonlySet<string>;
  }>(),
  {
    role: null,
    catalogLoading: false,
    submitting: false,
    isOwner: false,
    actorPermissions: () => new Set<string>(),
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (
    e: "submit",
    payload: {
      name: string;
      description: string | null;
      permissions: OrganizerPermission[];
    },
  ): void;
}>();

const name = ref("");
const description = ref("");
const selectedPermissions = ref<OrganizerPermission[]>([]);
const nameError = ref("");
const permissionsError = ref("");

const isViewMode = computed(() => props.mode === "view");

const sheetTitle = computed(() => {
  if (props.mode === "create") return "ایجاد نقش جدید";
  if (props.mode === "edit") return `ویرایش نقش «${props.role?.name ?? ""}»`;
  return `دسترسی‌های نقش «${props.role?.name ?? ""}»`;
});

const sheetDescription = computed(() => {
  if (props.mode === "create") {
    return "نام، توضیحات و دسترسی‌های مجاز برای این نقش را مشخص کنید.";
  }
  if (props.mode === "edit") {
    return "تغییرات دسترسی بلافاصله برای تمام همکاران دارای این نقش اعمال می‌شود.";
  }
  return "نمایش فقط‌خواندنی اطلاعات و دسترسی‌های تخصیص‌داده‌شده به این نقش.";
});

const syncForm = () => {
  nameError.value = "";
  permissionsError.value = "";

  if (props.mode === "create" || !props.role) {
    name.value = "";
    description.value = "";
    selectedPermissions.value = [];
    return;
  }

  name.value = props.role.name;
  description.value = props.role.description ?? "";
  selectedPermissions.value = [...props.role.permissions];
};

watch(
  () => [props.open, props.mode, props.role?.id] as const,
  ([isOpen]) => {
    if (isOpen) {
      syncForm();
    }
  },
  { immediate: true },
);

watch(name, () => {
  if (nameError.value) nameError.value = "";
});

watch(
  selectedPermissions,
  (val) => {
    if (permissionsError.value && val.length > 0) {
      permissionsError.value = "";
    }
  },
  { deep: true },
);

const handleSubmit = () => {
  if (isViewMode.value || props.submitting) return;

  const trimmedName = name.value.trim();
  const trimmedDesc = description.value.trim();
  let valid = true;

  if (!trimmedName) {
    nameError.value = "نام نقش الزامی است.";
    valid = false;
  } else if (trimmedName.length > 100) {
    nameError.value = "نام نقش نباید بیشتر از ۱۰۰ کاراکتر باشد.";
    valid = false;
  }

  if (selectedPermissions.value.length === 0) {
    permissionsError.value = "انتخاب حداقل یک دسترسی الزامی است.";
    valid = false;
  }

  if (!valid) return;

  emit("submit", {
    name: trimmedName,
    description: trimmedDesc ? trimmedDesc : null,
    permissions: [...selectedPermissions.value],
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-xl p-0 gap-0"
    drawer-content-class="h-[92vh] max-h-[92vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <form
      id="organizer-role-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <Alert
        v-if="isViewMode"
        class="rounded-2xl border-border/70 bg-muted/40 py-2.5"
      >
        <AlertDescription class="text-[11px] leading-5 text-muted-foreground">
          این نقش در حالت فقط‌خواندنی نمایش داده می‌شود.
        </AlertDescription>
      </Alert>

      <!-- Name -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-role-name" class="text-xs font-semibold">
          نام نقش
          <span v-if="!isViewMode" class="text-destructive">*</span>
        </Label>
        <Input
          id="organizer-role-name"
          v-model="name"
          type="text"
          :maxlength="100"
          :disabled="isViewMode || submitting"
          placeholder="مثلاً: مدیر فنی، مسئول رسانه..."
          class="h-10 rounded-xl text-xs"
          :aria-invalid="Boolean(nameError)"
        />
        <p v-if="nameError" class="text-[11px] text-destructive">
          {{ nameError }}
        </p>
      </div>

      <!-- Description -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <Label for="organizer-role-description" class="text-xs font-semibold">
            توضیحات
          </Label>
          <span class="text-[10px] text-muted-foreground">
            {{ description.length }} / 500
          </span>
        </div>
        <Textarea
          id="organizer-role-description"
          v-model="description"
          :maxlength="500"
          :disabled="isViewMode || submitting"
          rows="2"
          placeholder="توضیح کوتاهی درباره وظایف این نقش..."
          class="min-h-18 resize-none rounded-xl text-xs"
        />
      </div>

      <!-- Permission Matrix -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <Label class="text-xs font-semibold">
            دسترسی‌های نقش
            <span v-if="!isViewMode" class="text-destructive">*</span>
          </Label>
        </div>

        <p v-if="permissionsError" class="text-[11px] text-destructive">
          {{ permissionsError }}
        </p>

        <PermissionMatrix
          v-model="selectedPermissions"
          :catalog="catalog"
          :loading="catalogLoading"
          :disabled="isViewMode || submitting"
          :is-owner="isOwner"
          :actor-permissions="actorPermissions"
        />
      </div>
    </form>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2 px-1">
        <template v-if="isViewMode">
          <Button
            type="button"
            variant="outline"
            class="cursor-pointer rounded-full px-6 text-xs"
            @click="emit('update:open', false)"
          >
            بستن
          </Button>
        </template>

        <template v-else>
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
            form="organizer-role-form"
            :disabled="submitting || catalogLoading"
            class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
          >
            <Spinner v-if="submitting" class="size-3.5" />
            <span>{{ mode === "create" ? "ایجاد نقش" : "ذخیره تغییرات" }}</span>
          </Button>
        </template>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
