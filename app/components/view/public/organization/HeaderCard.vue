<template>
  <Card class="w-full shadow-xs! rounded-4xl py-5 gap-4">
    <CardContent class="px-5 flex flex-col gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-16 h-16 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden"
        >
          <img
            v-if="organization.logoUrl"
            :src="organization.logoUrl"
            :alt="organization.name"
            class="w-full h-full object-cover"
          />
          <icon-building v-else class="size-7 text-white" />
        </div>

        <div class="flex-1 min-w-0 flex flex-col gap-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-[14px] font-bold truncate">
              {{ organization.name }}
            </h1>
            <span
              class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
            >
              سازمان
            </span>
          </div>

          <div
            v-if="organization.city"
            class="text-[11px] text-gray-500 dark:text-gray-400"
          >
            {{ organization.city }}
          </div>
        </div>
      </div>

      <p
        v-if="organization.description"
        class="text-[11px] text-gray-600 dark:text-gray-300 text-justify leading-relaxed"
      >
        {{ organization.description }}
      </p>

      <div class="grid grid-cols-3 gap-2">
        <div
          class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
        >
          <span class="text-sm font-bold tabular-nums">
            {{ organization.stats.activeTeamsCount }}
          </span>
          <span class="text-[10px] text-gray-500 dark:text-gray-400">
            تیم‌های فعال
          </span>
        </div>

        <div
          class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
        >
          <span class="text-sm font-bold tabular-nums">
            {{ organization.stats.activeMembersCount }}
          </span>
          <span class="text-[10px] text-gray-500 dark:text-gray-400">
            اعضای فعال
          </span>
        </div>

        <div
          class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
        >
          <span class="text-sm font-bold tabular-nums">
            {{ organization.stats.editionsCount }}
          </span>
          <span class="text-[10px] text-gray-500 dark:text-gray-400">
            حضور در لیگ‌ها
          </span>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import type { PublicOrganizationDetail } from "~/store/publicProfile/state";

defineProps<{
  organization: PublicOrganizationDetail;
}>();
</script>
