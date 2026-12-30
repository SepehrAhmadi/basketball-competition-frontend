<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { MoveRequest } from "~/composables/organizer/competition/types";
import type { OrganizerGroupItem } from "~/store/organizer/groups/state";

const props = withDefaults(
  defineProps<{
    mode: "assign" | "manage";
    leagueTeamId: number;
    groups: OrganizerGroupItem[];
    currentGroupId?: number | null;
    canEdit: boolean;
    groupLocked?: boolean;
    groupLockMessage?: string;
    noGroups?: boolean;
  }>(),
  {
    currentGroupId: null,
    groupLocked: false,
    groupLockMessage: undefined,
    noGroups: false,
  },
);

const emit = defineEmits<{
  (e: "move", payload: MoveRequest): void;
}>();

const otherGroups = computed(() =>
  props.groups.filter((g) => g.id !== props.currentGroupId),
);
</script>

<template>
  <!-- Assign mode: unassigned team -> pick a group -->
  <template v-if="mode === 'assign'">
    <Tooltip v-if="noGroups">
      <TooltipTrigger as-child>
        <span class="inline-flex">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled
            class="size-7 rounded-full opacity-50"
            aria-label="انتقال به گروه"
          >
            <icon-arrow-left class="size-3.5" aria-hidden="true" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">ابتدا یک گروه بسازید.</TooltipContent>
    </Tooltip>

    <DropdownMenu v-else dir="rtl">
      <DropdownMenuTrigger as-child>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          :disabled="!canEdit"
          class="size-7 shrink-0 cursor-pointer rounded-full"
          aria-label="انتقال به گروه"
          title="انتقال به گروه"
        >
          <icon-arrow-left class="size-3.5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        dir="rtl"
        class="min-w-48 rounded-2xl p-1.5"
      >
        <DropdownMenuLabel class="px-2 py-1 text-[10.5px] font-semibold text-muted-foreground">
          انتقال به گروه
        </DropdownMenuLabel>
        <DropdownMenuItem
          v-for="g in groups"
          :key="g.id"
          :disabled="Boolean(g.lock)"
          class="cursor-pointer flex-col items-start gap-0.5 rounded-xl px-2.5 py-2 text-xs"
          @select="emit('move', { leagueTeamId, toGroupId: g.id })"
        >
          <div class="flex w-full items-center gap-2">
            <icon-arrow-left
              class="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span class="truncate font-medium">
              {{ g.name }} — {{ g.teamsCount }} تیم
            </span>
          </div>
          <span
            v-if="g.lock?.message"
            class="ps-5 text-[10px] leading-4 text-muted-foreground"
          >
            {{ g.lock.message }}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </template>

  <!-- Manage mode: team inside a group -->
  <template v-else>
    <Tooltip v-if="!canEdit || groupLocked">
      <TooltipTrigger as-child>
        <span class="inline-flex">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled
            class="size-7 rounded-full opacity-50"
            aria-label="عملیات تیم"
          >
            <icon-more-vertical class="size-4" aria-hidden="true" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">
        {{ groupLockMessage ?? "عملیات تیم غیرفعال است" }}
      </TooltipContent>
    </Tooltip>

    <DropdownMenu v-else dir="rtl">
      <DropdownMenuTrigger as-child>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          class="size-7 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
          aria-label="عملیات تیم"
          title="عملیات تیم"
        >
          <icon-more-vertical class="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        dir="rtl"
        class="min-w-52 rounded-2xl p-1.5"
      >
        <template v-if="otherGroups.length > 0">
          <DropdownMenuLabel class="px-2 py-1 text-[10.5px] font-semibold text-muted-foreground">
            انتقال به گروه دیگر
          </DropdownMenuLabel>
          <DropdownMenuItem
            v-for="target in otherGroups"
            :key="target.id"
            :disabled="Boolean(target.lock) || !canEdit || groupLocked"
            class="cursor-pointer flex-col items-start gap-0.5 rounded-xl px-2.5 py-2 text-xs"
            @select="emit('move', { leagueTeamId, toGroupId: target.id })"
          >
            <div class="flex w-full items-center gap-2">
              <icon-sync
                class="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span class="truncate font-medium">
                {{ target.name }} — {{ target.teamsCount }} تیم
              </span>
            </div>
            <span
              v-if="target.lock?.message"
              class="ps-5 text-[10px] leading-4 text-muted-foreground"
            >
              {{ target.lock.message }}
            </span>
          </DropdownMenuItem>
          <DropdownMenuSeparator class="my-1" />
        </template>

        <DropdownMenuItem
          :disabled="!canEdit || groupLocked"
          class="cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-xs"
          @select="emit('move', { leagueTeamId, toGroupId: null })"
        >
          <icon-close class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span class="font-medium">حذف از گروه</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </template>
</template>
