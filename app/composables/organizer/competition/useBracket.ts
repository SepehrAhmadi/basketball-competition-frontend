import { computed, ref, watch } from "vue";
import type {
  BestOfValue,
  BracketCandidateItem,
  BracketSeedItem,
  BracketSeriesItem,
  BracketSlot,
  BracketStatus,
  CreateOrganizerBracketPayload,
} from "~/store/organizer/brackets/state";
import type { GroupStandingRow } from "~/store/organizer/groups/state";
import {
  buildPreviewBracketTree,
  organizerRoundLabel,
  type PreviewSeedEntry,
} from "./bracketPreview";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGroupsBoard } from "./useGroupsBoard";

export interface SwappableOption {
  key: string;
  seriesId: number;
  slot: BracketSlot;
  leagueTeamId: number;
  seed: number;
  teamName: string;
  isBye: boolean;
  roundNumber: number;
  seriesSlot: number;
  label: string;
}

export function useBracket(
  ctx: CompetitionContext,
  board: ReturnType<typeof useGroupsBoard>,
) {
  const {
    bracketStore,
    gameStore,
    handlerStore,
    selectedLeagueId,
    perms,
    canBrackets,
    isSuspended,
  } = ctx;

  const defaultBestOf = ref<BestOfValue>(1);
  const knockoutCandidates = ref<BracketCandidateItem[]>([]);

  const seedsDialogOpen = ref(false);
  const swapDialogOpen = ref(false);
  const deleteDialogOpen = ref(false);

  const seriesSheetOpen = ref(false);
  const activeSeriesId = ref<number | null>(null);
  const seriesFormResetTick = ref(0);

  watch(
    () => bracketStore.preview,
    (val) => {
      if (val?.mode === "KNOCKOUT_ONLY") {
        knockoutCandidates.value = [...(val.candidates ?? [])];
      } else {
        knockoutCandidates.value = [];
      }
    },
  );

  const activeSeries = computed<BracketSeriesItem | null>(() => {
    const id = activeSeriesId.value;
    const b = bracketStore.bracket;
    if (!id || !b) return null;
    for (const round of b.rounds ?? []) {
      const found = (round.series ?? []).find((s) => s.id === id);
      if (found) return found;
    }
    return null;
  });

  watch(activeSeries, (series) => {
    if (!series && seriesSheetOpen.value) {
      seriesSheetOpen.value = false;
      activeSeriesId.value = null;
    }
  });

  const previewTree = computed(() => {
    const p = bracketStore.preview;
    if (!p) return null;
    if (p.mode === "GROUPED" && (p.seeds?.length ?? 0) >= 2) {
      const entries: PreviewSeedEntry[] = p.seeds.map((s) => ({
        seed: s.seed,
        leagueTeamId: s.leagueTeamId,
        groupId: s.groupId ?? null,
        team: s.team,
        organization: s.organization,
      }));
      return buildPreviewBracketTree(entries, defaultBestOf.value);
    }
    if (p.mode === "KNOCKOUT_ONLY" && knockoutCandidates.value.length >= 2) {
      const entries: PreviewSeedEntry[] = knockoutCandidates.value.map(
        (c, idx) => ({
          seed: idx + 1,
          leagueTeamId: c.leagueTeamId,
          groupId: null,
          team: c.team,
          organization: c.organization,
        }),
      );
      return buildPreviewBracketTree(entries, defaultBestOf.value);
    }
    return null;
  });

  const swappableOptions = computed<SwappableOption[]>(() => {
    const b = bracketStore.bracket;
    if (!b) return [];
    const totalRounds = b.totalRounds ?? 1;
    const list: SwappableOption[] = [];

    for (const round of b.rounds ?? []) {
      for (const s of round.series ?? []) {
        for (const side of ["A", "B"] as const) {
          const slotObj = side === "A" ? s.teamA : s.teamB;
          if (
            !slotObj ||
            slotObj.leagueTeamId === null ||
            slotObj.seed === null ||
            slotObj.swapLock !== null
          ) {
            continue;
          }
          const teamName = slotObj.team?.name ?? "—";
          const where = slotObj.isBye
            ? "استراحت"
            : `${organizerRoundLabel(s.roundNumber, totalRounds)} · بازی ${s.slot}`;
          list.push({
            key: `${s.id}:${side}`,
            seriesId: s.id,
            slot: side,
            leagueTeamId: slotObj.leagueTeamId,
            seed: slotObj.seed,
            teamName,
            isBye: Boolean(slotObj.isBye),
            roundNumber: s.roundNumber,
            seriesSlot: s.slot,
            label: `${teamName} — سید ${slotObj.seed} (${where})`,
          });
        }
      }
    }

    list.sort((a, bItem) => a.seed - bItem.seed);
    return list;
  });

  const liveSeeds = computed<BracketSeedItem[]>(() => {
    const seeds = bracketStore.bracket?.seeds ?? [];
    if (!ctx.isGroupedFormat.value || seeds.length === 0) return seeds;

    const standingByTeam = new Map<
      number,
      {
        groupName: string;
        rankInGroup: number | null;
        avgPoints: number;
        avgDifference: number;
      }
    >();

    for (const g of ctx.groupStore.groupList ?? []) {
      const standingsByTeam = new Map<number, GroupStandingRow>(
        (g.standings ?? []).map((row) => [row.leagueTeamId, row] as const),
      );
      for (const t of g.teams ?? []) {
        const st = standingsByTeam.get(t.leagueTeamId);
        const played = Number(st?.played ?? 0);
        const points = Number(st?.points ?? 0);
        const diff = Number(st?.difference ?? 0);
        standingByTeam.set(t.leagueTeamId, {
          groupName: g.name,
          rankInGroup: st?.rank ?? null,
          avgPoints:
            played > 0 ? Math.round((points / played) * 100) / 100 : 0,
          avgDifference:
            played > 0 ? Math.round((diff / played) * 100) / 100 : 0,
        });
      }
    }

    return seeds.map((s) => {
      const info = standingByTeam.get(s.leagueTeamId);
      if (!info) return s;
      return {
        ...s,
        groupName: s.groupName ?? info.groupName,
        rankInGroup: s.rankInGroup ?? info.rankInGroup,
        avgPoints: s.avgPoints ?? info.avgPoints,
        avgDifference: s.avgDifference ?? info.avgDifference,
      };
    });
  });

  const canSwapAny = computed(
    () =>
      !isSuspended.value &&
      perms.value.bracketsUpdate &&
      swappableOptions.value.length >= 2,
  );

  const canSubmitCreate = computed(() => {
    if (
      isSuspended.value ||
      !perms.value.bracketsCreate ||
      bracketStore.createLock
    ) {
      return false;
    }
    if (ctx.format.value === "KNOCKOUT_ONLY") {
      return knockoutCandidates.value.length >= 2;
    }
    return (bracketStore.preview?.seeds?.length ?? 0) >= 2;
  });

  const loadBracket = async () => {
    const id = selectedLeagueId.value;
    if (!id || !canBrackets.value) return;
    const ok = await bracketStore.fetchBracket(id);
    if (!ok) return;
    if (!bracketStore.bracket && perms.value.bracketsCreate) {
      await bracketStore.fetchPreview(id);
    }
  };

  const refreshBracket = async (force = false) => {
    const id = selectedLeagueId.value;
    if (!id || !canBrackets.value) return;
    if (!force && ctx.activeView.value !== "bracket" && !bracketStore.bracket) {
      return;
    }
    await bracketStore.fetchBracket(id);
    if (!bracketStore.bracket && perms.value.bracketsCreate) {
      await bracketStore.fetchPreview(id);
    }
    if (seriesSheetOpen.value && activeSeriesId.value) {
      await bracketStore.fetchSeriesGames(id, activeSeriesId.value);
    }
  };

  const moveCandidateUp = (index: number) => {
    if (isSuspended.value || index <= 0) return;
    const list = [...knockoutCandidates.value];
    const current = list[index]!;
    const prev = list[index - 1]!;
    list[index - 1] = current;
    list[index] = prev;
    knockoutCandidates.value = list;
  };

  const moveCandidateDown = (index: number) => {
    if (isSuspended.value || index >= knockoutCandidates.value.length - 1) return;
    const list = [...knockoutCandidates.value];
    const current = list[index]!;
    const next = list[index + 1]!;
    list[index + 1] = current;
    list[index] = next;
    knockoutCandidates.value = list;
  };

  const submitCreate = async () => {
    const id = selectedLeagueId.value;
    if (!id || isSuspended.value || !perms.value.bracketsCreate) return;

    const body: CreateOrganizerBracketPayload = {
      defaultBestOf: defaultBestOf.value,
    };

    if (ctx.format.value === "KNOCKOUT_ONLY") {
      if (knockoutCandidates.value.length < 2) {
        handlerStore.setError("حداقل ۲ تیم برای ساخت براکت لازم است.");
        return;
      }
      body.seeds = knockoutCandidates.value.map((c) => c.leagueTeamId);
    }

    const ok = await bracketStore.createBracket(id, body);
    if (ok) {
      void board.refreshData(true);
    } else {
      await loadBracket();
    }
  };

  const changeRoundBestOf = async (roundNumber: number, bestOf: BestOfValue) => {
    const id = selectedLeagueId.value;
    if (!id || isSuspended.value || !perms.value.bracketsUpdate) return;
    await bracketStore.updateRoundBestOf(id, roundNumber, bestOf);
  };

  const submitSwap = async (firstKey: string, secondKey: string) => {
    const id = selectedLeagueId.value;
    if (!id || isSuspended.value || !perms.value.bracketsUpdate) return;

    const first = swappableOptions.value.find((o) => o.key === firstKey);
    const second = swappableOptions.value.find((o) => o.key === secondKey);
    if (!first || !second) {
      handlerStore.setError("هر دو تیم را انتخاب کنید.");
      return;
    }
    if (first.key === second.key) {
      handlerStore.setError("دو تیم انتخاب‌شده نمی‌توانند یکسان باشند.");
      return;
    }

    const ok = await bracketStore.swapSlots(id, {
      first: { seriesId: first.seriesId, slot: first.slot },
      second: { seriesId: second.seriesId, slot: second.slot },
    });
    if (ok) swapDialogOpen.value = false;
  };

  const changeStatus = async (status: BracketStatus) => {
    const id = selectedLeagueId.value;
    if (!id || isSuspended.value || !perms.value.bracketsUpdate) return;
    await bracketStore.updateBracketStatus(id, status);
  };

  const confirmDelete = async () => {
    const id = selectedLeagueId.value;
    if (!id || isSuspended.value || !perms.value.bracketsDelete) return;

    const ok = await bracketStore.deleteBracket(id);
    deleteDialogOpen.value = false;
    if (ok) {
      seriesSheetOpen.value = false;
      activeSeriesId.value = null;
      await loadBracket();
      void board.refreshData(true);
    }
  };

  const openSeriesGames = async (series: BracketSeriesItem) => {
    const id = selectedLeagueId.value;
    if (!id) return;
    activeSeriesId.value = series.id;
    seriesSheetOpen.value = true;
    await bracketStore.fetchSeriesGames(id, series.id);
  };

  const createSeriesGame = async (payload: {
    homeLeagueTeamId: number;
    awayLeagueTeamId: number;
    scheduledDate?: string | null;
    scheduledTime?: string | null;
    rescheduledFromGameId?: number | null;
  }): Promise<boolean> => {
    const id = selectedLeagueId.value;
    const seriesId = activeSeriesId.value;
    if (!id || !seriesId || isSuspended.value || !perms.value.gamesCreate) {
      return false;
    }

    const created = await gameStore.createGame(id, {
      bracketSeriesId: seriesId,
      homeLeagueTeamId: payload.homeLeagueTeamId,
      awayLeagueTeamId: payload.awayLeagueTeamId,
      scheduledDate: payload.scheduledDate || null,
      scheduledTime: payload.scheduledTime || null,
      ...(payload.rescheduledFromGameId
        ? { rescheduledFromGameId: payload.rescheduledFromGameId }
        : {}),
    });
    if (!created) return false;

    seriesSheetOpen.value = false;
    seriesFormResetTick.value += 1;
    await Promise.all([
      bracketStore.fetchSeriesGames(id, seriesId),
      bracketStore.fetchBracket(id),
    ]);
    return true;
  };

  const updateSeriesGameSchedule = async (
    gameId: number,
    payload: { scheduledDate: string | null; scheduledTime: string | null },
  ): Promise<boolean> => {
    const id = selectedLeagueId.value;
    const seriesId = activeSeriesId.value;
    if (!id || !seriesId || isSuspended.value || !perms.value.gamesUpdate) {
      return false;
    }

    const ok = await gameStore.updateGameSchedule(id, gameId, payload);
    if (!ok) return false;

    seriesSheetOpen.value = false;
    seriesFormResetTick.value += 1;
    await bracketStore.fetchSeriesGames(id, seriesId);
    return true;
  };

  const resetBracketLocal = () => {
    defaultBestOf.value = 1;
    knockoutCandidates.value = [];
    seedsDialogOpen.value = false;
    swapDialogOpen.value = false;
    deleteDialogOpen.value = false;
    seriesSheetOpen.value = false;
    activeSeriesId.value = null;
    seriesFormResetTick.value = 0;
    bracketStore.reset();
  };

  return {
    defaultBestOf,
    knockoutCandidates,
    seedsDialogOpen,
    swapDialogOpen,
    deleteDialogOpen,
    seriesSheetOpen,
    activeSeriesId,
    activeSeries,
    seriesFormResetTick,
    previewTree,
    liveSeeds,
    swappableOptions,
    canSwapAny,
    canSubmitCreate,
    loadBracket,
    refreshBracket,
    moveCandidateUp,
    moveCandidateDown,
    submitCreate,
    changeRoundBestOf,
    submitSwap,
    changeStatus,
    confirmDelete,
    openSeriesGames,
    createSeriesGame,
    updateSeriesGameSchedule,
    resetBracketLocal,
  };
}
