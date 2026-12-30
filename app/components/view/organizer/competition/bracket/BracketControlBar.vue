<script setup lang="ts">
import { computed } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import { BEST_OF_OPTIONS } from "~/composables/organizer/competition/bracketPreview";
import { useCompetition } from "~/composables/organizer/competition/useCompetitionContext";
import type { BestOfValue } from "~/store/organizer/brackets/state";

const competition = useCompetition();
const { bracketStore, perms, format, isSuspended, bracket } = competition;

const defaultBestOfModel = computed<string>({
  get: () => String(bracket.defaultBestOf.value),
  set: (val) => {
    const parsed = Number(val) as BestOfValue;
    if (parsed === 1 || parsed === 3 || parsed === 5 || parsed === 7) {
      bracket.defaultBestOf.value = parsed;
    }
  },
});

const statusActionLock = computed(() => {
  const b = bracketStore.bracket;
  if (!b) return null;
  if (isSuspended.value) {
    return { message: "این برگزارکننده در حالت تعلیق قرار دارد." };
  }
  return b.status === "PUBLISHED" ? b.unpublishLock : b.publishLock;
});

const swapDisabledReason = computed<string | null>(() => {
  if (isSuspended.value) {
    return "این برگزارکننده در حالت تعلیق قرار دارد.";
  }
  if (!bracket.canSwapAny.value) {
    return "حداقل دو تیم بدون قفل برای جابه‌جایی لازم است.";
  }
  return null;
});

const deleteDisabledReason = computed<string | null>(() => {
  if (isSuspended.value) {
    return "این برگزارکننده در حالت تعلیق قرار دارد.";
  }
  return bracketStore.bracket?.deleteLock?.message ?? null;
});

const isPublished = computed(
  () => bracketStore.bracket?.status === "PUBLISHED",
);
</script>

<template>
  <Card
    class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
    dir="rtl"
  >
    <!-- Before Bracket Creation -->
    <CardContent v-if="!bracketStore.bracket" class="flex flex-col gap-3 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <div
            class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
          >
            <icon-plus class="size-4" aria-hidden="true" />
          </div>
          <div class="flex flex-col">
            <h2 class="text-sm font-bold text-foreground">ساخت براکت</h2>
            <p class="text-[11px] text-muted-foreground">
              تنظیمات اولیه جدول حذفی را انتخاب و نسخه پیش‌نویس را ایجاد کنید.
            </p>
          </div>
        </div>

        <Badge
          v-if="bracketStore.preview?.size"
          variant="outline"
          class="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
        >
          جدول {{ bracketStore.preview.size }} تیمی ·
          {{ bracketStore.preview.totalRounds }} دور
        </Badge>
      </div>

      <Alert
        v-if="isSuspended"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 px-3.5 py-2.5 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertDescription class="text-[11.5px] leading-5">
          این برگزارکننده در حالت تعلیق قرار دارد و ساخت براکت موقتاً غیرفعال
          است.
        </AlertDescription>
      </Alert>

      <Alert
        v-else-if="bracketStore.createLock"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 px-3.5 py-2.5 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertDescription class="text-[11.5px] leading-5">
          {{ bracketStore.createLock.message }}
        </AlertDescription>
      </Alert>

      <Alert
        v-else-if="!perms.bracketsCreate"
        class="rounded-2xl border-border/70 bg-muted/40 px-3.5 py-2.5 text-muted-foreground"
      >
        <AlertDescription class="text-[11.5px] leading-5">
          شما دسترسی ساخت براکت ندارید.
        </AlertDescription>
      </Alert>

      <div
        v-else
        class="flex flex-wrap items-end justify-between gap-3 border-t border-border/60 pt-3"
      >
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex w-full flex-col gap-1.5 sm:w-56">
            <Label
              for="bracket-default-best-of"
              class="text-[11px] font-semibold text-muted-foreground"
            >
              تعداد بازی پیش‌فرض هر سری
            </Label>
            <Select
              v-model="defaultBestOfModel"
              :disabled="bracketStore.submitting"
            >
              <SelectTrigger
                id="bracket-default-best-of"
                class="h-9 w-full rounded-xl bg-card text-xs shadow-xs"
              >
                <SelectValue placeholder="انتخاب فرمت سری" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem
                  v-for="opt in BEST_OF_OPTIONS"
                  :key="opt.value"
                  :value="String(opt.value)"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <p
            v-if="format === 'KNOCKOUT_ONLY'"
            class="pb-2 text-[11px] leading-5 text-muted-foreground"
          >
            ترتیب سیدبندی تیم‌ها را از ستون سمت راست تنظیم کرده و سپس براکت را
            بسازید.
          </p>
        </div>

        <Button
          type="button"
          :disabled="bracketStore.submitting || !bracket.canSubmitCreate.value"
          class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
          @click="bracket.submitCreate()"
        >
          <Spinner v-if="bracketStore.submitting" class="size-3.5" />
          <icon-check v-else class="size-3.5" aria-hidden="true" />
          <span>ساخت براکت (پیش‌نویس)</span>
        </Button>
      </div>
    </CardContent>

    <!-- After Bracket Creation -->
    <CardContent v-else class="flex flex-col gap-3 p-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <!-- Title & Metadata -->
        <div class="flex flex-wrap items-center gap-2">
          <div
            class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
          >
            <icon-cup class="size-4" aria-hidden="true" />
          </div>
          <h2 class="text-sm font-bold text-foreground">مدیریت براکت</h2>

          <Badge
            variant="outline"
            class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
            :class="
              isPublished
                ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-amber-300/80 bg-amber-50/80 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300'
            "
          >
            {{ isPublished ? "منتشرشده" : "پیش‌نویس" }}
          </Badge>

          <Badge
            variant="secondary"
            class="rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
          >
            جدول {{ bracketStore.bracket.size }} تیمی ·
            {{ bracketStore.bracket.totalRounds }} دور
          </Badge>
        </div>

        <!-- Actions -->
        <div class="flex flex-wrap items-center gap-2">
          <!-- Publish / Unpublish -->
          <template v-if="perms.bracketsUpdate">
            <Tooltip :disabled="!statusActionLock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    size="sm"
                    :variant="isPublished ? 'outline' : 'default'"
                    :disabled="
                      Boolean(statusActionLock) || bracketStore.submitting
                    "
                    class="h-8.5 gap-1.5 rounded-full px-4 text-xs font-semibold"
                    :class="[
                      !isPublished
                        ? 'bg-primary text-white hover:bg-primary/90'
                        : '',
                      Boolean(statusActionLock) || bracketStore.submitting
                        ? 'cursor-not-allowed opacity-55'
                        : 'cursor-pointer',
                    ]"
                    @click="
                      bracket.changeStatus(isPublished ? 'DRAFT' : 'PUBLISHED')
                    "
                  >
                    <Spinner v-if="bracketStore.submitting" class="size-3.5" />
                    <icon-view
                      v-else-if="!isPublished"
                      class="size-3.5"
                      aria-hidden="true"
                    />
                    <icon-view-off
                      v-else
                      class="size-3.5"
                      aria-hidden="true"
                    />
                    <span>
                      {{ isPublished ? "برگشت به پیش‌نویس" : "انتشار براکت" }}
                    </span>
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent v-if="statusActionLock" side="top">
                {{ statusActionLock.message }}
              </TooltipContent>
            </Tooltip>

            <!-- Swap Teams -->
            <Tooltip :disabled="!swapDisabledReason">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    :disabled="
                      Boolean(swapDisabledReason) || bracketStore.submitting
                    "
                    class="h-8.5 gap-1.5 rounded-full px-3.5 text-xs"
                    :class="
                      Boolean(swapDisabledReason) || bracketStore.submitting
                        ? 'cursor-not-allowed opacity-55'
                        : 'cursor-pointer'
                    "
                    @click="bracket.swapDialogOpen.value = true"
                  >
                    <icon-exchange class="size-3.5" aria-hidden="true" />
                    <span>جابه‌جایی تیم‌ها</span>
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent v-if="swapDisabledReason" side="top">
                {{ swapDisabledReason }}
              </TooltipContent>
            </Tooltip>
          </template>

          <!-- View Seeds -->
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="h-8.5 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs"
            @click="bracket.seedsDialogOpen.value = true"
          >
            <icon-list class="size-3.5" aria-hidden="true" />
            <span>مشاهده سیدها</span>
          </Button>

          <!-- Delete Bracket (neutral outline per panel rule) -->
          <Tooltip v-if="perms.bracketsDelete" :disabled="!deleteDisabledReason">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  :disabled="
                    Boolean(deleteDisabledReason) || bracketStore.submitting
                  "
                  class="h-8.5 gap-1.5 rounded-full px-3.5 text-xs"
                  :class="
                    Boolean(deleteDisabledReason) || bracketStore.submitting
                      ? 'cursor-not-allowed opacity-55'
                      : 'cursor-pointer'
                  "
                  @click="bracket.deleteDialogOpen.value = true"
                >
                  <icon-trash class="size-3.5" aria-hidden="true" />
                  <span>حذف براکت</span>
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent v-if="deleteDisabledReason" side="top">
              {{ deleteDisabledReason }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <!-- Advisory Chips -->
      <div
        v-if="bracketStore.bracket.issues?.length"
        class="flex flex-wrap gap-1.5 border-t border-border/60 pt-2.5"
      >
        <AdvisoryChip
          v-for="(issue, i) in bracketStore.bracket.issues"
          :key="`${issue.code}-${i}`"
          :advisory="issue"
        />
      </div>
    </CardContent>
  </Card>
</template>
