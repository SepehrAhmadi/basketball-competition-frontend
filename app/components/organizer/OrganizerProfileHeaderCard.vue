<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHandlerStore } from "~/store/handler";
import type { OrganizerProfile } from "~/store/organizer/workspace/state";

const props = withDefaults(
  defineProps<{
    profile: OrganizerProfile;
    organizerTypeLabel?: string;
    entityKindLabel?: string;
  }>(),
  {
    organizerTypeLabel: "",
    entityKindLabel: "",
  },
);

const handlerStore = useHandlerStore();

const locationLabel = computed(() =>
  [props.profile.province, props.profile.city].filter(Boolean).join("، "),
);

const copyPublicLink = async () => {
  if (!import.meta.client) return;
  const fullUrl = `${window.location.origin}/o/${props.profile.slug}`;
  try {
    await navigator.clipboard.writeText(fullUrl);
    handlerStore.setSuccess("لینک اختصاصی برگزارکننده کپی شد.");
  } catch {
    handlerStore.setError("کپی لینک انجام نشد. لطفاً دستی کپی کنید.");
  }
};
</script>

<template>
  <Card class="overflow-hidden rounded-4xl p-0! shadow-xs!">
    <!-- Banner -->
    <div class="relative h-28 w-full overflow-hidden bg-muted/40 sm:h-36">
      <img
        v-if="props.profile.bannerUrl"
        :src="props.profile.bannerUrl"
        :alt="`بنر ${props.profile.name}`"
        class="h-full w-full object-cover"
      />
      <div
        v-else
        class="app-ambient-backdrop h-full w-full bg-primary/10"
        aria-hidden="true"
      />
    </div>

    <!-- Body -->
    <div class="px-5 pb-5 sm:px-6">
      <div class="-mt-10 mb-3 flex flex-wrap items-end justify-between gap-3">
        <div
          class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-card shadow-sm"
        >
          <img
            v-if="props.profile.logoUrl"
            :src="props.profile.logoUrl"
            :alt="`لوگوی ${props.profile.name}`"
            class="h-full w-full object-cover"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center bg-primary/10 text-foreground/70"
          >
            <icon-building class="size-8" aria-hidden="true" />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 pt-2">
          <Badge
            v-if="props.profile.verificationBadge === 'OFFICIAL'"
            variant="secondary"
            class="gap-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <icon-shield-check class="size-3.5" aria-hidden="true" />
            <span>برگزارکننده رسمی</span>
          </Badge>
          <Badge
            v-else-if="props.profile.verificationBadge === 'VERIFIED'"
            variant="secondary"
            class="gap-1 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
          >
            <icon-shield-check class="size-3.5" aria-hidden="true" />
            <span>تاییدشده</span>
          </Badge>
          <Badge
            v-else
            variant="outline"
            class="rounded-full text-muted-foreground"
          >
            احراز نشده
          </Badge>

          <Badge
            v-if="props.profile.status === 'SUSPENDED'"
            variant="destructive"
            class="rounded-full"
          >
            معلق
          </Badge>
          <Badge
            v-else
            variant="secondary"
            class="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            فعال
          </Badge>
        </div>
      </div>

      <h2 class="text-base font-bold text-foreground sm:text-lg">
        {{ props.profile.name }}
      </h2>

      <div
        v-if="props.organizerTypeLabel || props.entityKindLabel || locationLabel"
        class="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
      >
        <span
          v-if="props.organizerTypeLabel"
          class="inline-flex items-center gap-1.5"
        >
          <icon-building
            class="size-4 shrink-0 text-foreground/70"
            aria-hidden="true"
          />
          <span>{{ props.organizerTypeLabel }}</span>
        </span>
        <span
          v-if="props.entityKindLabel"
          class="inline-flex items-center gap-1.5"
        >
          <icon-user
            class="size-4 shrink-0 text-foreground/70"
            aria-hidden="true"
          />
          <span>{{ props.entityKindLabel }}</span>
        </span>
        <span
          v-if="locationLabel"
          class="inline-flex items-center gap-1.5"
        >
          <icon-globe
            class="size-4 shrink-0 text-foreground/70"
            aria-hidden="true"
          />
          <span>{{ locationLabel }}</span>
        </span>
      </div>

      <div
        class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3"
      >
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-full bg-muted/60 px-3 py-1 text-xs text-muted-foreground"
            dir="ltr"
          >
            /o/{{ props.profile.slug }}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="h-7 cursor-pointer gap-1.5 rounded-full px-3 text-[11px]"
            aria-label="کپی لینک اختصاصی برگزارکننده"
            @click="copyPublicLink"
          >
            <icon-copy class="size-3.5" aria-hidden="true" />
            <span>کپی لینک</span>
          </Button>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            v-if="props.profile.membership.isOwner"
            class="rounded-full bg-primary text-white"
          >
            مالک برگزارکننده
          </Badge>
          <Badge
            v-for="role in props.profile.membership.roles"
            :key="role.id"
            variant="outline"
            class="rounded-full"
          >
            {{ role.name }}
          </Badge>
        </div>
      </div>
    </div>
  </Card>
</template>
