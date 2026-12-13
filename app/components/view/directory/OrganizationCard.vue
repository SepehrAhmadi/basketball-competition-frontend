<template>
  <NuxtLink
    :to="`/organizations/${organization.id}`"
    class="block"
    :aria-label="`مشاهده سازمان ${organization.name}`"
  >
    <Card
      class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
    >
      <CardContent class="px-3">
        <div class="w-full flex justify-start items-center gap-3">
          <div
            class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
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
            <div class="flex items-center gap-2 min-w-0">
              <div class="text-[12px] font-semibold truncate">
                {{ organization.name }}
              </div>
              <span
                class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
              >
                سازمان
              </span>
            </div>

            <div
              class="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400"
            >
              <template v-if="organization.city">
                <span>{{ organization.city }}</span>
                <span>·</span>
              </template>
              <span>{{ organization.activeTeamsCount }} تیم فعال</span>
            </div>
          </div>

          <icon-arrow-left
            class="size-4 text-gray-500 dark:text-gray-300 shrink-0"
          />
        </div>
      </CardContent>
    </Card>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { DirectoryOrganizationCard } from "~/store/directory/state";

defineProps<{
  organization: DirectoryOrganizationCard;
}>();
</script>
