<template>
  <Card class="w-full shadow-xs! rounded-4xl py-5 gap-3">
    <CardContent class="px-0 flex flex-col gap-3">
      <div class="flex items-center gap-3 min-w-0 px-5">
        <div
          class="w-16 h-16 rounded-full border border-gray-300 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
        >
          <img
            :src="user.photoUrl || defaultAvatar"
            :alt="user.fullName"
            class="w-full h-full object-cover"
          />
        </div>

        <div class="flex-1 min-w-0 flex flex-col gap-1.5">
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-[14px] font-bold truncate">
              {{ user.fullName }}
            </h1>
            <span
              v-if="user.age"
              class="text-[10px] text-gray-500 dark:text-gray-400 shrink-0"
            >
              {{ user.age }} ساله
            </span>
          </div>

          <div v-if="roleBadges.length > 0" class="flex flex-wrap gap-1.5">
            <span
              v-for="badge in roleBadges"
              :key="badge.role"
              class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              {{ badge.label }}
            </span>
          </div>
        </div>
      </div>

      <!-- Sport attributes as divided icon list (matches League Card style) -->
      <div
        v-if="attributeItems.length > 0"
        class="flex flex-col divide-y divide-gray-200 dark:divide-gray-700 border-t border-gray-200 dark:border-gray-700"
      >
        <div
          v-for="attr in attributeItems"
          :key="attr.label"
          class="flex justify-start items-center gap-1.5 py-2.75 text-[10px] px-5"
        >
          <component
            :is="attr.icon"
            class="size-4.5 shrink-0 text-gray-500 dark:text-gray-300"
          />
          <span class="text-gray-600 dark:text-gray-300">
            {{ attr.label }} :
          </span>
          <span class="font-semibold">
            {{ attr.value }}
          </span>
        </div>
      </div>

      <!-- Managed organizations -->
      <div
        v-if="user.managedOrganizations.length > 0"
        class="px-5 pt-2 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center gap-1.5"
      >
        <span class="text-[10px] text-gray-500 dark:text-gray-400">
          مدیر باشگاه:
        </span>
        <NuxtLink
          v-for="org in user.managedOrganizations"
          :key="org.id"
          :to="`/organizations/${org.id}`"
          class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] bg-muted border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:shadow-glow-primary transition"
        >
          <icon-building class="size-3 shrink-0" />
          <span>{{ org.name }}</span>
        </NuxtLink>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import defaultAvatar from "~/assets/img/avatar.png";
import IconUsers from "~/components/icon/users.vue";
import IconChart from "~/components/icon/chart.vue";
import IconDocument from "~/components/icon/document.vue";
import IconCheckCircle from "~/components/icon/checkCircle.vue";
import type { PublicUserDetail } from "~/store/publicProfile/state";

const props = defineProps<{
  user: PublicUserDetail;
}>();

const ROLE_LABELS: Record<string, string> = {
  PLAYER: "بازیکن",
  COACH: "مربی",
  REFEREE: "داور",
  ORGANIZATION_ADMIN: "مدیر باشگاه",
};

const roleBadges = computed(() =>
  props.user.roles
    .filter((role) => Boolean(ROLE_LABELS[role]))
    .map((role) => ({ role, label: ROLE_LABELS[role] })),
);

const attributeItems = computed(() => {
  const items: Array<{ label: string; value: string; icon: Component }> = [];
  if (props.user.player?.positions?.length) {
    items.push({
      label: "پست",
      value: props.user.player.positions.join("، "),
      icon: IconUsers,
    });
  }
  if (props.user.player?.height) {
    items.push({
      label: "قد",
      value: `${props.user.player.height} سانتی‌متر`,
      icon: IconChart,
    });
  }
  if (props.user.coach?.degree) {
    items.push({
      label: "مدرک مربیگری",
      value: props.user.coach.degree,
      icon: IconDocument,
    });
  }
  if (props.user.referee?.licenseLevel) {
    items.push({
      label: "درجه داوری",
      value: props.user.referee.licenseLevel,
      icon: IconCheckCircle,
    });
  }
  return items;
});
</script>
