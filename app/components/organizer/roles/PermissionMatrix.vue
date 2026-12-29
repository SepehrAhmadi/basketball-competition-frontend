<script setup lang="ts">
import { computed, ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { OrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import type {
  OrganizerPermissionCatalogEntry,
  OrganizerPermissionCatalogGroup,
} from "~/store/organizer/roles/state";

const props = withDefaults(
  defineProps<{
    modelValue: OrganizerPermission[];
    catalog: OrganizerPermissionCatalogGroup[];
    loading?: boolean;
    disabled?: boolean;
    isOwner?: boolean;
    actorPermissions?: ReadonlySet<string>;
  }>(),
  {
    loading: false,
    disabled: false,
    isOwner: false,
    actorPermissions: () => new Set<string>(),
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: OrganizerPermission[]): void;
}>();

const search = ref("");

const selectedSet = computed(() => new Set<OrganizerPermission>(props.modelValue));

const directRequiresMap = computed(() => {
  const map = new Map<OrganizerPermission, OrganizerPermission[]>();
  for (const group of props.catalog) {
    for (const perm of group.permissions) {
      map.set(perm.code, [...perm.requires]);
    }
  }
  return map;
});

const directDependentsMap = computed(() => {
  const map = new Map<OrganizerPermission, OrganizerPermission[]>();
  for (const group of props.catalog) {
    for (const perm of group.permissions) {
      for (const req of perm.requires) {
        const list = map.get(req) ?? [];
        list.push(perm.code);
        map.set(req, list);
      }
    }
  }
  return map;
});

const labelMap = computed(() => {
  const map = new Map<OrganizerPermission, string>();
  for (const group of props.catalog) {
    for (const perm of group.permissions) {
      map.set(perm.code, perm.label);
    }
  }
  return map;
});

const getTransitiveRequires = (
  code: OrganizerPermission,
): OrganizerPermission[] => {
  const visited = new Set<OrganizerPermission>();
  const stack = [...(directRequiresMap.value.get(code) ?? [])];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current) || current === code) continue;
    visited.add(current);
    for (const next of directRequiresMap.value.get(current) ?? []) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return [...visited];
};

const getTransitiveDependents = (
  code: OrganizerPermission,
): OrganizerPermission[] => {
  const visited = new Set<OrganizerPermission>();
  const stack = [...(directDependentsMap.value.get(code) ?? [])];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current) || current === code) continue;
    visited.add(current);
    for (const next of directDependentsMap.value.get(current) ?? []) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return [...visited];
};

const isPermissionGrantable = (code: OrganizerPermission): boolean => {
  if (props.isOwner) return true;
  if (!props.actorPermissions.has(code)) return false;
  return getTransitiveRequires(code).every((req) =>
    props.actorPermissions.has(req),
  );
};

const isImpliedByOtherSelected = (code: OrganizerPermission): boolean => {
  if (!selectedSet.value.has(code)) return false;
  const dependents = getTransitiveDependents(code);
  return dependents.some((dep) => selectedSet.value.has(dep));
};

const totalPermissionsCount = computed(() =>
  props.catalog.reduce((sum, group) => sum + group.permissions.length, 0),
);

const filteredCatalog = computed<OrganizerPermissionCatalogGroup[]>(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return props.catalog;

  const result: OrganizerPermissionCatalogGroup[] = [];
  for (const group of props.catalog) {
    if (group.title.toLowerCase().includes(q)) {
      result.push(group);
      continue;
    }
    const matchingPerms = group.permissions.filter(
      (p) =>
        p.label.toLowerCase().includes(q) || p.code.toLowerCase().includes(q),
    );
    if (matchingPerms.length > 0) {
      result.push({
        title: group.title,
        permissions: matchingPerms,
      });
    }
  }
  return result;
});

const togglePermission = (
  code: OrganizerPermission,
  checked: boolean | "indeterminate",
) => {
  if (props.disabled) return;
  const isChecked = checked === true;
  const next = new Set<OrganizerPermission>(props.modelValue);

  if (isChecked) {
    if (!isPermissionGrantable(code)) return;
    next.add(code);
    for (const req of getTransitiveRequires(code)) {
      next.add(req);
    }
  } else {
    next.delete(code);
    for (const dep of getTransitiveDependents(code)) {
      next.delete(dep);
    }
  }

  emit("update:modelValue", [...next]);
};

const getGroupGrantablePerms = (
  perms: OrganizerPermissionCatalogEntry[],
): OrganizerPermissionCatalogEntry[] =>
  perms.filter((p) => isPermissionGrantable(p.code));

const isGroupFullySelected = (
  perms: OrganizerPermissionCatalogEntry[],
): boolean => {
  const grantable = getGroupGrantablePerms(perms);
  if (grantable.length === 0) return false;
  return grantable.every((p) => selectedSet.value.has(p.code));
};

const toggleGroup = (perms: OrganizerPermissionCatalogEntry[]) => {
  if (props.disabled) return;
  const grantable = getGroupGrantablePerms(perms);
  if (grantable.length === 0) return;

  const next = new Set<OrganizerPermission>(props.modelValue);
  if (isGroupFullySelected(perms)) {
    for (const p of perms) {
      next.delete(p.code);
      for (const dep of getTransitiveDependents(p.code)) {
        next.delete(dep);
      }
    }
  } else {
    for (const p of grantable) {
      next.add(p.code);
      for (const req of getTransitiveRequires(p.code)) {
        next.add(req);
      }
    }
  }

  emit("update:modelValue", [...next]);
};

const clearAll = () => {
  if (props.disabled) return;
  emit("update:modelValue", []);
};

const getRequirementLabels = (perm: OrganizerPermissionCatalogEntry) =>
  perm.requires.map((code) => labelMap.value.get(code) ?? code);
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Loading -->
    <div v-if="loading" class="flex flex-col gap-3" aria-hidden="true">
      <Skeleton class="h-10 w-full rounded-xl" />
      <div v-for="n in 3" :key="n" class="rounded-2xl border border-border/60 p-3.5">
        <Skeleton class="mb-3 h-4 w-32 rounded-md" />
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Skeleton class="h-8 w-full rounded-lg" />
          <Skeleton class="h-8 w-full rounded-lg" />
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Search & Summary Bar -->
      <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="search"
            type="text"
            placeholder="جستجو در دسترسی‌ها..."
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

        <div class="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
          <Badge variant="secondary" class="rounded-full px-3 py-1 text-[11px] font-semibold">
            {{ modelValue.length }} / {{ totalPermissionsCount }} انتخاب‌شده
          </Badge>
          <Button
            v-if="!disabled && modelValue.length > 0"
            type="button"
            variant="ghost"
            size="sm"
            class="h-7 cursor-pointer rounded-full px-2.5 text-[11px] text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="clearAll"
          >
            پاک کردن همه
          </Button>
        </div>
      </div>

      <!-- Empty Search State -->
      <div
        v-if="filteredCatalog.length === 0"
        class="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground"
      >
        دسترسی‌ای با عبارت «{{ search }}» یافت نشد.
      </div>

      <!-- Permission Groups -->
      <div v-else class="flex flex-col gap-3">
        <div
          v-for="group in filteredCatalog"
          :key="group.title"
          class="rounded-2xl border border-border/70 bg-card/70 p-3.5"
        >
          <div class="mb-2.5 flex items-center justify-between gap-2 border-b border-border/50 pb-2">
            <div class="flex items-center gap-2">
              <h4 class="text-xs font-bold text-foreground">
                {{ group.title }}
              </h4>
              <span class="text-[10.5px] text-muted-foreground">
                ({{ group.permissions.filter((p) => selectedSet.has(p.code)).length }}/{{ group.permissions.length }})
              </span>
            </div>

            <Button
              v-if="!disabled && getGroupGrantablePerms(group.permissions).length > 0"
              type="button"
              variant="ghost"
              size="sm"
              class="h-6 cursor-pointer rounded-full px-2 text-[10.5px] font-medium text-primary hover:bg-primary/10 dark:text-sky-300"
              @click="toggleGroup(group.permissions)"
            >
              {{ isGroupFullySelected(group.permissions) ? "لغو گروه" : "انتخاب گروه" }}
            </Button>
          </div>

          <div class="grid grid-cols-1 gap-2">
            <label
              v-for="perm in group.permissions"
              :key="perm.code"
              class="flex items-start gap-2.5 rounded-xl border border-transparent px-2 py-2 transition-colors"
              :class="[
                selectedSet.has(perm.code)
                  ? 'border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/10'
                  : 'hover:bg-muted/50',
                disabled || !isPermissionGrantable(perm.code)
                  ? 'cursor-not-allowed opacity-70'
                  : 'cursor-pointer',
              ]"
            >
              <Checkbox
                :model-value="selectedSet.has(perm.code)"
                :disabled="disabled || !isPermissionGrantable(perm.code)"
                class="mt-0.5"
                @update:model-value="(val) => togglePermission(perm.code, val)"
              />

              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-xs font-medium text-foreground">
                    {{ perm.label }}
                  </span>
                  <Badge
                    v-if="isImpliedByOtherSelected(perm.code)"
                    variant="secondary"
                    class="h-4 rounded-full bg-sky-100 px-1.5 text-[9.5px] font-medium text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    پیش‌نیاز
                  </Badge>
                  <Badge
                    v-if="!isPermissionGrantable(perm.code) && !disabled"
                    variant="outline"
                    class="h-4 rounded-full border-amber-300/80 px-1.5 text-[9.5px] font-medium text-amber-700 dark:border-amber-800 dark:text-amber-300"
                  >
                    خارج از دسترسی شما
                  </Badge>
                </div>

                <p
                  v-if="perm.requires.length > 0"
                  class="mt-0.5 text-[10px] leading-4 text-muted-foreground"
                >
                  پیش‌نیاز: {{ getRequirementLabels(perm).join("، ") }}
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
