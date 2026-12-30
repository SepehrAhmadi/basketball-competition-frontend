<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  BracketCandidateItem,
  BracketSeedItem,
} from "~/store/organizer/brackets/state";

type TableRowItem = Partial<BracketSeedItem> &
  Pick<BracketCandidateItem, "leagueTeamId" | "team" | "organization">;

const props = withDefaults(
  defineProps<{
    items: TableRowItem[];
    mode: "grouped-preview" | "knockout-order" | "live";
    disabled?: boolean;
    flush?: boolean;
    layout?: "table" | "list";
  }>(),
  {
    disabled: false,
    flush: false,
    layout: "table",
  },
);

const emit = defineEmits<{
  (e: "move-up", index: number): void;
  (e: "move-down", index: number): void;
}>();

const showGroupColumns = computed(
  () =>
    props.mode === "grouped-preview" ||
    (props.mode === "live" && props.items.some((i) => i.groupName != null)),
);

const formatDiff = (value: number | null | undefined) => {
  if (value == null) return "—";
  return value > 0 ? `+${value}` : String(value);
};

const highlightedTeamId = ref<number | null>(null);
let highlightTimer: ReturnType<typeof setTimeout> | null = null;

const clearHighlightTimer = () => {
  if (highlightTimer) {
    clearTimeout(highlightTimer);
    highlightTimer = null;
  }
};

const triggerHighlight = (leagueTeamId: number) => {
  clearHighlightTimer();
  highlightedTeamId.value = leagueTeamId;
  highlightTimer = setTimeout(() => {
    highlightedTeamId.value = null;
    highlightTimer = null;
  }, 1000);
};

const handleMove = (
  direction: "up" | "down",
  index: number,
  leagueTeamId: number,
) => {
  triggerHighlight(leagueTeamId);
  if (direction === "up") {
    emit("move-up", index);
  } else {
    emit("move-down", index);
  }
};

onBeforeUnmount(clearHighlightTimer);
</script>

<template>
  <div
    class="flex flex-col gap-2"
    :class="flush ? 'min-h-0 flex-1' : ''"
    dir="rtl"
  >
    <div
      v-if="items.length === 0"
      class="flex flex-col items-center justify-center gap-2 py-10 text-center text-muted-foreground"
      :class="flush ? 'px-4' : ''"
    >
      <icon-row-chart class="size-7 opacity-70" aria-hidden="true" />
      <span class="text-xs">تیمی برای نمایش وجود ندارد.</span>
    </div>

    <div
      v-else-if="layout === 'list'"
      class="seeds-table-scroll overflow-x-hidden overflow-y-auto bg-card"
      :class="
        flush
          ? 'min-h-0 flex-1 border-t border-border/70'
          : 'rounded-2xl border border-border/70'
      "
    >
      <TransitionGroup
        name="seed-row"
        tag="div"
        class="divide-y divide-border/50"
      >
        <div
          v-for="(item, idx) in items"
          :key="item.leagueTeamId"
          class="flex min-w-0 gap-2 py-2.5 transition-[background-color,box-shadow] duration-500 ease-out"
          :class="[
            flush ? 'px-4' : 'px-3',
            mode === 'knockout-order' ? 'items-center' : 'items-start',
            highlightedTeamId === item.leagueTeamId
              ? 'relative z-10 bg-primary/12 ring-1 ring-inset ring-primary/30'
              : 'hover:bg-muted/25',
          ]"
        >
        <!-- Seed -->
        <span
          class="w-7 shrink-0 text-[11px] font-bold text-foreground tabular-nums"
          :class="mode === 'knockout-order' ? '' : 'pt-1.5'"
        >
          #{{ item.seed ?? idx + 1 }}
        </span>

        <!-- Reorder Buttons (between seed and team in knockout-order mode) -->
        <div
          v-if="mode === 'knockout-order'"
          class="flex shrink-0 items-center gap-0.5"
        >
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="size-6 rounded-full"
            :class="
              disabled || idx === 0
                ? 'cursor-not-allowed opacity-45'
                : 'cursor-pointer'
            "
            :disabled="disabled || idx === 0"
            aria-label="انتقال به بالا"
            @click="handleMove('up', idx, item.leagueTeamId)"
          >
            <icon-arrow-down class="size-3 rotate-180" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="size-6 rounded-full"
            :class="
              disabled || idx === items.length - 1
                ? 'cursor-not-allowed opacity-45'
                : 'cursor-pointer'
            "
            :disabled="disabled || idx === items.length - 1"
            aria-label="انتقال به پایین"
            @click="handleMove('down', idx, item.leagueTeamId)"
          >
            <icon-arrow-down class="size-3" aria-hidden="true" />
          </Button>
        </div>

        <!-- Team & Metadata -->
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <!-- Line 1: Avatar + Team Name/Org + Status -->
          <div class="flex min-w-0 items-center gap-2">
            <div
              class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
            >
              <img
                v-if="item.team?.logoUrl"
                :src="item.team.logoUrl"
                :alt="`لوگوی ${item.team.name}`"
                class="h-full w-full object-cover"
              />
              <icon-users
                v-else
                class="size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
            </div>

            <Tooltip>
              <TooltipTrigger as-child>
                <div class="flex min-w-0 flex-1 cursor-default flex-col">
                  <span class="truncate text-xs font-medium text-foreground">
                    {{ item.team?.name ?? "—" }}
                  </span>
                  <span
                    v-if="item.organization?.name"
                    class="truncate text-[10px] text-muted-foreground"
                  >
                    {{ item.organization.name }}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" class="max-w-60 text-right" dir="rtl">
                <div class="flex flex-col gap-0.5">
                  <span class="text-xs font-semibold">
                    {{ item.team?.name ?? "—" }}
                  </span>
                  <span
                    v-if="item.organization?.name"
                    class="text-[10.5px] opacity-80"
                  >
                    {{ item.organization.name }}
                  </span>
                </div>
              </TooltipContent>
            </Tooltip>

            <div v-if="mode !== 'knockout-order'" class="shrink-0">
              <Badge
                v-if="item.isBye"
                variant="outline"
                class="rounded-full border-sky-200/80 bg-sky-50/80 px-2 py-0 text-[10px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
              >
                Bye
              </Badge>
              <span
                v-else
                class="text-[10.5px] whitespace-nowrap text-muted-foreground"
              >
                دور ۱
              </span>
            </div>
          </div>

          <!-- Line 2: Group & Averages Chips (grouped modes only) -->
          <div
            v-if="showGroupColumns"
            class="flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground"
          >
            <span class="rounded-md bg-muted/60 px-1.5 py-0.5 text-foreground/80">
              {{ item.groupName ?? "—" }}
              <template v-if="item.rankInGroup != null">
                (رتبه {{ item.rankInGroup }})
              </template>
            </span>
            <span class="rounded-md bg-muted/60 px-1.5 py-0.5">
              {{ item.avgPoints ?? "—" }} امتیاز
            </span>
            <span class="rounded-md bg-muted/60 px-1.5 py-0.5">
              تفاضل
              <span dir="ltr" class="inline-block">
                {{ formatDiff(item.avgDifference) }}
              </span>
            </span>
          </div>
        </div>
        </div>
      </TransitionGroup>
    </div>

    <div
      v-else
      class="seeds-table-scroll overflow-auto bg-card"
      :class="
        flush
          ? 'min-h-0 flex-1 border-t border-border/70'
          : 'rounded-2xl border border-border/70'
      "
    >
      <table
        class="w-full min-w-max border-collapse text-right whitespace-nowrap"
      >
        <thead :class="flush ? 'sticky top-0 z-10' : ''">
          <tr
            class="border-b border-border/70 text-[11px] font-semibold text-muted-foreground"
            :class="flush ? 'bg-muted' : 'bg-muted/40'"
          >
            <th
              class="w-12 px-2.5 py-2.5"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              سید
            </th>
            <th
              v-if="mode === 'knockout-order'"
              class="w-20 px-2.5 py-2.5 text-center"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              ترتیب
            </th>
            <th
              class="px-2.5 py-2.5"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              تیم
            </th>
            <th
              v-if="showGroupColumns"
              class="px-2.5 py-2.5"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              گروه
            </th>
            <th
              v-if="showGroupColumns"
              class="px-2.5 py-2.5 text-center"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              میانگین
            </th>
            <th
              v-if="mode !== 'knockout-order'"
              class="w-16 px-2.5 py-2.5 text-center"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              وضعیت
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, idx) in items"
            :key="item.leagueTeamId"
            class="border-b border-border/50 text-xs transition-colors duration-500 ease-out last:border-b-0"
            :class="
              highlightedTeamId === item.leagueTeamId
                ? 'bg-primary/12'
                : 'hover:bg-muted/20'
            "
          >
            <td
              class="px-2.5 py-2 font-bold text-foreground"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              #{{ item.seed ?? idx + 1 }}
            </td>

            <td
              v-if="mode === 'knockout-order'"
              class="px-2.5 py-2 text-center"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              <div class="inline-flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  class="size-7 rounded-full"
                  :class="
                    disabled || idx === 0
                      ? 'cursor-not-allowed opacity-45'
                      : 'cursor-pointer'
                  "
                  :disabled="disabled || idx === 0"
                  aria-label="انتقال به بالا"
                  @click="handleMove('up', idx, item.leagueTeamId)"
                >
                  <icon-arrow-down
                    class="size-3.5 rotate-180"
                    aria-hidden="true"
                  />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  class="size-7 rounded-full"
                  :class="
                    disabled || idx === items.length - 1
                      ? 'cursor-not-allowed opacity-45'
                      : 'cursor-pointer'
                  "
                  :disabled="disabled || idx === items.length - 1"
                  aria-label="انتقال به پایین"
                  @click="handleMove('down', idx, item.leagueTeamId)"
                >
                  <icon-arrow-down class="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </td>

            <td
              class="px-2.5 py-2"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              <div class="flex min-w-0 items-center gap-2">
                <div
                  class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
                >
                  <img
                    v-if="item.team?.logoUrl"
                    :src="item.team.logoUrl"
                    :alt="`لوگوی ${item.team.name}`"
                    class="h-full w-full object-cover"
                  />
                  <icon-users
                    v-else
                    class="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                <div class="flex min-w-0 flex-col">
                  <span class="truncate font-medium text-foreground">
                    {{ item.team?.name ?? "—" }}
                  </span>
                  <span
                    v-if="item.organization?.name"
                    class="truncate text-[10px] text-muted-foreground"
                  >
                    {{ item.organization.name }}
                  </span>
                </div>
              </div>
            </td>

            <td
              v-if="showGroupColumns"
              class="px-2.5 py-2 text-[11px]"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              <div class="font-medium text-foreground">
                {{ item.groupName ?? "—" }}
              </div>
              <div
                v-if="item.rankInGroup != null"
                class="text-[10px] text-muted-foreground"
              >
                رتبه {{ item.rankInGroup }}
              </div>
            </td>

            <td
              v-if="showGroupColumns"
              class="px-2.5 py-2 text-center text-[11px]"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              <div class="font-medium text-foreground">
                {{ item.avgPoints ?? "—" }} امتیاز
              </div>
              <div class="text-[10px] text-muted-foreground">
                تفاضل
                {{
                  item.avgDifference == null
                    ? "—"
                    : item.avgDifference > 0
                      ? `+${item.avgDifference}`
                      : item.avgDifference
                }}
              </div>
            </td>

            <td
              v-if="mode !== 'knockout-order'"
              class="px-2.5 py-2 text-center"
              :class="flush ? 'first:ps-4 last:pe-4' : ''"
            >
              <Badge
                v-if="item.isBye"
                variant="outline"
                class="rounded-full border-sky-200/80 bg-sky-50/80 px-2 py-0 text-[10px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
              >
                Bye
              </Badge>
              <span v-else class="text-[11px] text-muted-foreground">
                دور ۱
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.seeds-table-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
}

.seeds-table-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.seeds-table-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.seeds-table-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.seed-row-move {
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
