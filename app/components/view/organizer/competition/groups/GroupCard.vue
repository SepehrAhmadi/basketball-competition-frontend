<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { MoveRequest } from "~/composables/organizer/competition/types";
import type { useTeamDragDrop } from "~/composables/organizer/competition/useTeamDragDrop";
import type {
  CompetitionAdvisory,
  GroupStandingRow,
  GroupTeamItem,
  OrganizerGroupItem,
} from "~/store/organizer/groups/state";
import GroupTeamRowMenu from "./GroupTeamRowMenu.vue";

type MergedGroupRow = GroupTeamItem & Partial<GroupStandingRow>;

const props = defineProps<{
  group: OrganizerGroupItem;
  groups: OrganizerGroupItem[];
  canEdit: boolean;
  canManage: boolean;
  canEditGroup: boolean;
  canDeleteGroup: boolean;
  canOpenGames: boolean;
  editDisabled: boolean;
  deleteDisabled: boolean;
  leagueLock?: CompetitionAdvisory | null;
  busyTeamId: number | null;
  isEditing: boolean;
  dragDrop: ReturnType<typeof useTeamDragDrop>;
}>();

const emit = defineEmits<{
  (e: "move", payload: MoveRequest): void;
  (e: "open-games", groupId: number): void;
  (e: "edit", group: OrganizerGroupItem): void;
  (e: "delete", group: OrganizerGroupItem): void;
}>();

const formatDiff = (value: number) =>
  value > 0 ? `+ ${value}` : value < 0 ? `− ${Math.abs(value)}` : "0";

const groupRows = computed<MergedGroupRow[]>(() => {
  const standings = new Map<number, GroupStandingRow>(
    (props.group.standings ?? []).map((row) => [row.leagueTeamId, row]),
  );
  return [...(props.group.teams ?? [])]
    .map((team) => ({
      ...team,
      ...(standings.get(team.leagueTeamId) ?? {}),
    }))
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
});

const hasWarnings = computed(() =>
  Boolean(
    props.group.lock ||
      props.group.qualifiersLock ||
      (props.group.issues?.length ?? 0) > 0,
  ),
);

const isRowTied = (row: MergedGroupRow) => {
  if (row.rank == null) return false;
  return (props.group.issues ?? []).some(
    (issue) =>
      issue.code === "UNRESOLVED_TIE" &&
      typeof issue.params?.fromRank === "number" &&
      typeof issue.params?.toRank === "number" &&
      row.rank! >= issue.params.fromRank &&
      row.rank! <= issue.params.toRank,
  );
};

const isRowDraggable = (team: MergedGroupRow) =>
  props.canEdit &&
  !props.group.lock &&
  team.teamStatus !== "DELETED" &&
  props.busyTeamId !== team.leagueTeamId;

const isDropValid = computed(() =>
  props.dragDrop.isDropTargetValid(props.group.id, Boolean(props.group.lock)),
);

const isDropActive = computed(
  () => props.dragDrop.dragOverTarget.value === props.group.id,
);

const cardClass = computed(() => {
  if (isDropActive.value) {
    return "border-dashed border-primary/70 bg-primary/5 ring-2 ring-primary/40";
  }
  if (isDropValid.value) {
    return "border-dashed border-primary/45";
  }
  if (props.isEditing) {
    return "border-foreground/40";
  }
  return "border-border/70";
});

const issueDotClass = (severity: CompetitionAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
};
</script>

<template>
  <Card
    class="flex h-full flex-col gap-0 rounded-3xl border bg-card py-0 shadow-xs! transition-all"
    :class="cardClass"
    @dragover="
      dragDrop.onDragOver($event, group.id, Boolean(group.lock))
    "
    @dragleave="dragDrop.onDragLeave($event, group.id)"
    @drop="dragDrop.onDrop($event, group.id, Boolean(group.lock))"
  >
    <CardContent class="flex h-full flex-col gap-3 p-4">
      <!-- Header -->
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-sm font-bold text-foreground">
            {{ group.name }}
          </h3>
          <p
            v-if="group.gamesCount > 0"
            class="mt-0.5 truncate text-[11px] text-muted-foreground"
          >
            {{ group.finishedGamesCount }} از {{ group.gamesCount }} بازی دارای
            نتیجه
          </p>
        </div>

        <!-- Circular Neutral Action Buttons -->
        <div class="flex shrink-0 items-center gap-1.5">
          <!-- Info / Warnings Menu -->
          <DropdownMenu dir="rtl">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="relative size-8 cursor-pointer rounded-full"
                aria-label="اطلاعات گروه"
              >
                <icon-info-circle
                  class="size-3.5"
                  :class="
                    hasWarnings ? 'text-amber-600 dark:text-amber-400' : ''
                  "
                  aria-hidden="true"
                />
                <span
                  v-if="hasWarnings"
                  class="absolute top-1 right-1 size-1.5 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              dir="rtl"
              class="flex min-w-60 max-w-80 flex-col gap-1 rounded-2xl p-2 text-[11.5px]"
            >
              <DropdownMenuLabel class="px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                اطلاعات و هشدارهای گروه
              </DropdownMenuLabel>

              <DropdownMenuItem
                class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
              >
                <span class="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
                <span>{{ group.teamsCount ?? group.teams.length }} تیم</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
              >
                <span
                  class="size-2 shrink-0 rounded-full"
                  :class="
                    group.qualifiersOverride !== null
                      ? 'bg-sky-500'
                      : 'bg-muted-foreground/50'
                  "
                />
                <span>
                  صعود: {{ group.qualifiers ?? "—" }}
                  {{ group.qualifiersOverride !== null ? "(سفارشی)" : "" }}
                </span>
              </DropdownMenuItem>

              <DropdownMenuItem
                v-if="group.lock"
                class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
              >
                <span class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" />
                <span>{{ group.lock.message }}</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                v-if="group.qualifiersLock"
                class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
              >
                <span class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" />
                <span>{{ group.qualifiersLock.message }}</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                v-for="(issue, i) in group.issues ?? []"
                :key="`${issue.code}-${i}`"
                class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
              >
                <span
                  class="mt-1.5 size-2 shrink-0 rounded-full"
                  :class="issueDotClass(issue.severity)"
                />
                <span>{{ issue.message }}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Group Games Button -->
          <Tooltip v-if="canOpenGames">
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
                aria-label="بازی‌های این گروه"
                @click="emit('open-games', group.id)"
              >
                <icon-list class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">بازی‌های این گروه</TooltipContent>
          </Tooltip>

          <!-- Edit Group Button -->
          <Tooltip v-if="canEditGroup">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="editDisabled"
                  class="size-8 cursor-pointer rounded-full disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label="ویرایش گروه"
                  @click="emit('edit', group)"
                >
                  <icon-edit class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ leagueLock?.message ?? "ویرایش" }}
            </TooltipContent>
          </Tooltip>

          <!-- Delete Group Button -->
          <Tooltip v-if="canDeleteGroup">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="deleteDisabled"
                  class="size-8 cursor-pointer rounded-full disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label="حذف گروه"
                  @click="emit('delete', group)"
                >
                  <icon-trash class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ group.lock?.message ?? leagueLock?.message ?? "حذف" }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <!-- Standings Table -->
      <div class="w-full overflow-x-auto pb-1">
        <table class="w-full min-w-[560px] table-fixed text-right">
          <thead>
            <tr class="text-[11px] text-muted-foreground">
              <th class="w-8 py-2 text-center font-medium">#</th>
              <th class="w-[28%] px-2 py-2 font-medium">تیم</th>
              <th class="w-10 py-2 text-center font-medium">بازی</th>
              <th class="w-11 py-2 text-center font-medium">امتیاز</th>
              <th class="w-9 py-2 text-center font-medium">برد</th>
              <th class="w-9 py-2 text-center font-medium">باخت</th>
              <th class="w-10 py-2 text-center font-medium">زده</th>
              <th class="w-10 py-2 text-center font-medium">خورده</th>
              <th class="w-12 py-2 text-center font-medium">تفاضل</th>
              <th class="w-10 py-2" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="groupRows.length === 0">
              <td
                colspan="10"
                class="border-t border-dashed border-border/80 py-7 text-center text-xs text-muted-foreground"
              >
                <div class="flex flex-col items-center gap-1.5">
                  <icon-exchange class="size-5 opacity-70" aria-hidden="true" />
                  <span>
                    {{
                      canManage
                        ? "تیمی را به اینجا بکشید یا از منوی عملیات استفاده کنید."
                        : "این گروه تیمی ندارد."
                    }}
                  </span>
                </div>
              </td>
            </tr>

            <tr
              v-for="element in groupRows"
              :key="element.leagueTeamId"
              :draggable="isRowDraggable(element)"
              class="border-t border-border/50 transition-colors"
              :class="[
                isRowTied(element)
                  ? 'bg-amber-100/70 dark:bg-amber-900/25'
                  : element.qualified
                    ? 'bg-emerald-100/70 dark:bg-emerald-900/25'
                    : 'hover:bg-muted/30',
                element.teamStatus === 'DELETED' ? 'opacity-60' : '',
                isRowDraggable(element)
                  ? 'cursor-grab active:cursor-grabbing'
                  : '',
                dragDrop.draggingTeamId.value === element.leagueTeamId
                  ? 'opacity-50'
                  : '',
              ]"
              @dragstart="
                dragDrop.onDragStart(
                  $event,
                  element.leagueTeamId,
                  group.id,
                  Boolean(group.lock),
                  element.teamStatus,
                )
              "
              @dragend="dragDrop.onDragEnd()"
            >
              <td class="py-2 text-center text-xs font-medium text-foreground">
                {{ element.rank ?? "—" }}
              </td>
              <td class="px-2 py-2">
                <div class="flex min-w-0 items-center gap-2">
                  <div
                    class="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40"
                  >
                    <img
                      v-if="element.team?.logoUrl"
                      :src="element.team.logoUrl"
                      :alt="`لوگوی ${element.team.name}`"
                      class="h-full w-full object-cover"
                      draggable="false"
                    />
                    <icon-users
                      v-else
                      class="size-3.5 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <div class="min-w-0 flex-1">
                    <Tooltip :disabled="dragDrop.isDragging.value">
                      <TooltipTrigger as-child>
                        <div class="truncate text-xs font-medium text-foreground">
                          {{ element.team?.name ?? "—" }}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        {{ element.organization?.name ?? "—" }}
                      </TooltipContent>
                    </Tooltip>
                    <div
                      class="truncate text-[10px] text-muted-foreground md:hidden"
                    >
                      {{ element.organization?.name ?? "—" }}
                    </div>
                  </div>
                  <Badge
                    v-if="element.teamStatus === 'DELETED'"
                    variant="secondary"
                    class="shrink-0 rounded-full px-1.5 py-0 text-[9.5px]"
                  >
                    حذف‌شده
                  </Badge>
                </div>
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                {{ element.played ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs font-bold text-foreground">
                {{ element.points ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                {{ element.won ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                {{ element.lost ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                {{ element.pointsFor ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                {{ element.pointsAgainst ?? "—" }}
              </td>
              <td class="py-2 text-center text-xs text-foreground">
                <span dir="ltr" class="inline-block">
                  {{
                    element.difference == null
                      ? "—"
                      : formatDiff(element.difference)
                  }}
                </span>
              </td>
              <td class="py-2 text-center">
                <Spinner
                  v-if="busyTeamId === element.leagueTeamId"
                  class="mx-auto size-4 text-primary"
                />
                <GroupTeamRowMenu
                  v-else-if="canManage && !dragDrop.isDragging.value"
                  mode="manage"
                  :league-team-id="element.leagueTeamId"
                  :groups="groups"
                  :current-group-id="group.id"
                  :can-edit="canEdit"
                  :group-locked="Boolean(group.lock)"
                  :group-lock-message="group.lock?.message"
                  @move="emit('move', $event)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
</template>
