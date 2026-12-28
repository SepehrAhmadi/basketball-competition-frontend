<template>
  <div class="flex flex-col gap-8 py-4">
    <!-- Top Commercial Hero -->
    <section class="grid grid-cols-12 gap-8 items-center">
      <!-- Right 7 cols: Intro + Search + Filter + Type Chips -->
      <div class="col-span-7 flex flex-col gap-5 min-w-0">
        <div class="flex flex-col gap-2.5">
          <div
            class="inline-flex items-center gap-2 w-fit rounded-full px-3.5 py-1 bg-card border border-border/70 shadow-xs text-[11px] font-medium text-gray-700 dark:text-gray-200"
          >
            <icon-building class="size-3.5 text-primary" />
            <span>دایرکتوری رسمی بسکتبال</span>
          </div>

          <h1
            class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            باشگاه‌ها، سازمان‌ها و تیم‌ها
          </h1>
          <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl">
            جستجو و مرور باشگاه‌ها، سازمان‌های ورزشی و تیم‌های فعال در تمام رده‌های سنی به همراه پروفایل و آمار کامل هر تیم
          </p>
        </div>

        <!-- Search + Filter Row -->
        <div class="flex items-center gap-3">
          <div class="relative flex-1 max-w-lg">
            <icon-search
              class="absolute inset-s-3.5 top-1/2 -translate-y-1/2 size-4.5 text-gray-400 pointer-events-none"
            />
            <Input
              :model-value="searchText"
              placeholder="جستجوی نام تیم یا باشگاه..."
              aria-label="جستجوی نام تیم یا باشگاه"
              class="ps-10 pe-10 h-11 rounded-full bg-card border-gray-200 dark:border-gray-700"
              @update:model-value="emit('update:searchText', String($event))"
            />
            <Button
              v-if="searchText.trim() !== ''"
              type="button"
              variant="ghost"
              size="icon-sm"
              class="absolute inset-e-1.5 top-1/2 -translate-y-1/2 rounded-full text-gray-400"
              aria-label="پاک کردن جستجو"
              @click="emit('clearSearch')"
            >
              <icon-close class="size-4" />
            </Button>
          </div>

          <Button
            size="sm"
            variant="outline"
            class="relative bg-card rounded-full h-11 px-5 shrink-0"
            aria-label="فیلتر رده سنی"
            @click="emit('openFilter')"
          >
            <icon-filter class="size-4" />
            فیلتر
            <span
              v-if="ageCategoryId !== null"
              class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
            />
          </Button>
        </div>

        <!-- Type Chips -->
        <div class="flex items-center gap-2 flex-wrap">
          <button
            v-for="chip in typeChips"
            :key="`desk-dir-${chip.value}`"
            type="button"
            :aria-pressed="selectedType === chip.value"
            :class="
              cn(
                'rounded-full px-4 py-1.5 text-xs transition-colors whitespace-nowrap cursor-pointer',
                selectedType === chip.value
                  ? 'bg-primary text-white font-semibold shadow-xs'
                  : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-primary/40',
              )
            "
            @click="emit('selectType', chip.value)"
          >
            {{ chip.label }}
          </button>
        </div>
      </div>

      <!-- Left 5 cols: 3D Clubs & Jerseys Visual -->
      <div class="col-span-5 flex items-center justify-center">
        <LayoutInteractive3DVisual
          :src="directoryClubsImg"
          alt="باشگاه‌ها و تیم‌های بسکتبال"
          :max-tilt="7"
          class="w-full max-w-[340px]"
          img-class="max-h-[300px]"
        />
      </div>
    </section>

    <!-- Directory Grid -->
    <section class="pt-6 border-t border-border/60 flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2 text-gray-700 dark:text-gray-200">
          <icon-building class="size-4 text-primary" />
          <span class="text-sm font-semibold">
            {{
              isSearchActive
                ? `نتایج جستجو برای «${debouncedSearch.trim() || searchText.trim()}»`
                : sectionLabel
            }}
          </span>
        </div>
      </div>

      <!-- Loading Skeletons -->
      <div
        v-if="isFirstLoading || (isSearchActive && isSearchWaiting)"
        class="grid grid-cols-2 xl:grid-cols-3 gap-3"
        aria-hidden="true"
      >
        <Card
          v-for="n in 6"
          :key="`desk-dir-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-3 px-1"
        >
          <CardContent class="px-3">
            <div class="w-full flex items-center gap-3">
              <Skeleton class="w-15 h-15 rounded-full shrink-0" />
              <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                <div class="flex items-center gap-2">
                  <Skeleton class="h-4 w-32 rounded-md" />
                  <Skeleton class="h-4 w-11 rounded-full" />
                </div>
                <Skeleton class="h-3.5 w-36 rounded-md" />
              </div>
              <Skeleton class="size-4 rounded-md shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Empty State -->
      <Card v-else-if="items.length === 0" class="w-full shadow-xs! rounded-4xl">
        <CardContent
          class="flex flex-col justify-center items-center gap-3 p-10"
        >
          <icon-search
            v-if="isSearchActive"
            class="size-9 text-gray-400 dark:text-gray-300"
          />
          <icon-building
            v-else
            class="size-10 text-gray-400 dark:text-gray-300"
          />
          <div class="text-gray-500 dark:text-gray-300 text-sm text-center">
            {{
              isSearchActive
                ? `نتیجه‌ای برای «${debouncedSearch}» یافت نشد`
                : "موردی یافت نشد"
            }}
          </div>
          <Button
            v-if="hasActiveFilter"
            size="sm"
            variant="outline"
            aria-label="حذف فیلترها"
            @click="emit('resetAllFilters')"
          >
            حذف فیلترها
          </Button>
        </CardContent>
      </Card>

      <!-- Results Multi-Column Grid -->
      <InfiniteScroll
        v-else
        :has-more="hasMore"
        :loading="loading && page > 1"
        @load-more="emit('loadMore')"
      >
        <div class="grid grid-cols-2 xl:grid-cols-3 gap-3">
          <template
            v-for="item in items"
            :key="`desk-${item.entityType}-${item.id}`"
          >
            <ViewDirectoryOrganizationCard
              v-if="item.entityType === 'ORGANIZATION'"
              :organization="item"
            />
            <ViewDirectoryTeamCard v-else :team="item" />
          </template>
        </div>
      </InfiniteScroll>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import type { DirectoryItem, DirectoryMode } from "~/store/directory/state";
import type { PaginationMeta } from "~/store/publicProfile/state";
import directoryClubsImg from "~/assets/img/desktop/directory-clubs.png";

defineProps<{
  searchText: string;
  debouncedSearch: string;
  selectedType: DirectoryMode;
  ageCategoryId: number | null;
  typeChips: Array<{ value: DirectoryMode; label: string }>;
  items: DirectoryItem[];
  meta: PaginationMeta | null;
  loading: boolean;
  initialized: boolean;
  page: number;
  hasMore: boolean;
  isSearchActive: boolean;
  isSearchWaiting: boolean;
  isFirstLoading: boolean;
  hasActiveFilter: boolean;
  sectionLabel: string;
}>();

const emit = defineEmits<{
  (e: "update:searchText", value: string): void;
  (e: "selectType", value: DirectoryMode): void;
  (e: "openFilter"): void;
  (e: "clearSearch"): void;
  (e: "resetAllFilters"): void;
  (e: "loadMore"): void;
}>();
</script>
