import { computed, reactive, ref, watch } from "vue";
import type {
  CreateOrganizerGamePayload,
  OrganizerGameItem,
} from "~/store/organizer/games/state";
import type { OrganizerGroupItem } from "~/store/organizer/groups/state";
import type { GameFormMode } from "./types";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGamesList } from "./useGamesList";
import type { useGroupsBoard } from "./useGroupsBoard";

const defaultGameForm = () => ({
  groupId: null as number | null,
  homeId: null as number | null,
  awayId: null as number | null,
  date: "",
  time: "",
});

export function useGameForm(
  ctx: CompetitionContext,
  games: ReturnType<typeof useGamesList>,
  board: ReturnType<typeof useGroupsBoard>,
  onBracketRefresh?: () => void,
) {
  const { groupStore, gameStore, handlerStore, selectedLeagueId } = ctx;

  const formSheetOpen = ref(false);
  const gameForm = reactive(defaultGameForm());
  const editingGame = ref<OrganizerGameItem | null>(null);
  const rescheduleSource = ref<OrganizerGameItem | null>(null);
  const pairCount = ref<number | null>(null);

  const gameFormMode = computed<GameFormMode>(() =>
    rescheduleSource.value
      ? "reschedule"
      : editingGame.value
        ? "edit"
        : "create",
  );

  const gameFormTitle = computed(
    () =>
      ({
        create: "ثبت بازی جدید",
        edit: "ویرایش زمان‌بندی بازی",
        reschedule: "برگزاری مجدد بازی",
      })[gameFormMode.value],
  );

  const pairMax = computed(() =>
    ctx.league.value?.groupRoundType === "DOUBLE_ROUND" ? 2 : 1,
  );

  const pairBlocked = computed(
    () => pairCount.value !== null && pairCount.value >= pairMax.value,
  );

  const gameFormBlock = computed<{
    type: "info" | "warning";
    text: string;
  } | null>(() => {
    if (ctx.isSuspended.value) {
      return {
        type: "warning",
        text: "این برگزارکننده در حالت تعلیق قرار دارد.",
      };
    }
    if (gameStore.gameLock) {
      return { type: "warning", text: gameStore.gameLock.message };
    }
    if (ctx.format.value === "KNOCKOUT_ONLY") {
      return {
        type: "info",
        text: "در ساختار فقط حذفی، بازی‌ها از تب «براکت» و داخل هر سری ثبت می‌شوند.",
      };
    }
    if (!ctx.perms.value.gamesCreate) {
      return { type: "info", text: "دسترسی ایجاد بازی ندارید." };
    }
    return null;
  });

  const activeTeams = (g: OrganizerGroupItem) =>
    (g.teams ?? []).filter((t) => t.teamStatus !== "DELETED");

  const formGroupOptions = computed(() =>
    groupStore.groupList.map((g) => {
      const count = activeTeams(g).length;
      return {
        value: g.id,
        label: count < 2 ? `${g.name} (کمتر از دو تیم)` : g.name,
        disabled: count < 2,
      };
    }),
  );

  const formTeamOptions = computed(() => {
    const g = groupStore.groupList.find((x) => x.id === gameForm.groupId);
    return g
      ? activeTeams(g).map((t) => ({
          value: t.leagueTeamId,
          label: t.team?.name ?? "—",
        }))
      : [];
  });

  const homeOptions = computed(() =>
    formTeamOptions.value.filter((o) => o.value !== gameForm.awayId),
  );

  const awayOptions = computed(() =>
    formTeamOptions.value.filter((o) => o.value !== gameForm.homeId),
  );

  const resetGameForm = () => {
    editingGame.value = null;
    rescheduleSource.value = null;
    Object.assign(gameForm, defaultGameForm());
    pairCount.value = null;
  };

  const closeFormSheet = () => {
    formSheetOpen.value = false;
    resetGameForm();
  };

  const onFormGroupChange = () => {
    gameForm.homeId = null;
    gameForm.awayId = null;
    pairCount.value = null;
  };

  const openCreateSheet = () => {
    if (gameFormBlock.value) return;
    resetGameForm();
    formSheetOpen.value = true;
  };

  const openEditSchedule = (game: OrganizerGameItem) => {
    if (ctx.isSuspended.value || game.scheduleLock) return;
    resetGameForm();
    editingGame.value = game;
    gameForm.date = game.scheduledDate ?? "";
    gameForm.time = game.scheduledTime ?? "";
    formSheetOpen.value = true;
  };

  const openReschedule = (game: OrganizerGameItem) => {
    if (ctx.isSuspended.value || gameStore.gameLock || !ctx.perms.value.gamesCreate) {
      return;
    }
    resetGameForm();
    rescheduleSource.value = game;
    gameForm.groupId = game.group?.id ?? null;
    gameForm.homeId = game.homeTeam.leagueTeamId;
    gameForm.awayId = game.awayTeam.leagueTeamId;
    formSheetOpen.value = true;
  };

  const swapRescheduleTeams = () => {
    const prevHome = gameForm.homeId;
    gameForm.homeId = gameForm.awayId;
    gameForm.awayId = prevHome;
  };

  const onGamesChanged = () => {
    if (ctx.activeView.value === "games") {
      void games.loadGames();
      void games.loadFilterOptions();
    }
    void board.refreshData(true);
    onBracketRefresh?.();
  };

  const submitGameForm = async (): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    if (!leagueId) return;

    const date = gameForm.date || null;
    const time = gameForm.time || null;
    if ((date === null) !== (time === null)) {
      handlerStore.setError("تاریخ و ساعت باید همزمان وارد شوند.");
      return;
    }

    if (gameFormMode.value === "edit" && editingGame.value) {
      if (editingGame.value.scheduleLock) {
        handlerStore.setError(editingGame.value.scheduleLock.message);
        closeFormSheet();
        return;
      }
      const ok = await gameStore.updateGameSchedule(
        leagueId,
        editingGame.value.id,
        {
          scheduledDate: date,
          scheduledTime: time,
        },
      );
      if (ok) {
        closeFormSheet();
      }
      onGamesChanged();
      return;
    }

    if (!ctx.perms.value.gamesCreate) return;
    if (!gameForm.groupId || !gameForm.homeId || !gameForm.awayId) {
      handlerStore.setError("لطفاً تمام فیلدهای الزامی را پر کنید.");
      return;
    }

    const payload: CreateOrganizerGamePayload = {
      homeLeagueTeamId: gameForm.homeId,
      awayLeagueTeamId: gameForm.awayId,
      ...(date ? { scheduledDate: date, scheduledTime: time } : {}),
      ...(rescheduleSource.value
        ? { rescheduledFromGameId: rescheduleSource.value.id }
        : {}),
    };

    const created = await gameStore.createGame(leagueId, payload);
    if (created) {
      closeFormSheet();
    }
    onGamesChanged();
  };

  watch(
    () => [gameForm.homeId, gameForm.awayId, formSheetOpen.value] as const,
    ([home, away, isOpen]) => {
      pairCount.value = null;
      const id = selectedLeagueId.value;
      if (!isOpen || !id || !home || !away || gameFormMode.value === "edit") {
        return;
      }
      void gameStore
        .fetchPairGames(id, { leagueTeamId: home, page: 1, pageSize: 100 })
        .then((list) => {
          if (gameForm.homeId !== home || gameForm.awayId !== away) return;
          pairCount.value = list.filter(
            (g) =>
              g.group !== null &&
              g.status !== "CANCELED" &&
              (g.homeTeam.leagueTeamId === away ||
                g.awayTeam.leagueTeamId === away),
          ).length;
        });
    },
  );

  watch(
    () => gameStore.gameLock,
    (lock) => {
      if (lock && formSheetOpen.value && gameFormMode.value !== "edit") {
        closeFormSheet();
      }
    },
  );

  watch(
    () => gameStore.gameList,
    (list) => {
      if (!formSheetOpen.value) return;
      if (editingGame.value) {
        const fresh = list.find((g) => g.id === editingGame.value!.id);
        if (!fresh || fresh.scheduleLock) {
          closeFormSheet();
        } else {
          editingGame.value = fresh;
        }
      }
      if (rescheduleSource.value) {
        const fresh = list.find((g) => g.id === rescheduleSource.value!.id);
        if (!fresh || fresh.status !== "CANCELED" || fresh.rescheduledTo) {
          closeFormSheet();
        }
      }
    },
  );

  return {
    formSheetOpen,
    gameForm,
    editingGame,
    rescheduleSource,
    gameFormMode,
    gameFormTitle,
    pairCount,
    pairMax,
    pairBlocked,
    gameFormBlock,
    formGroupOptions,
    homeOptions,
    awayOptions,
    onFormGroupChange,
    openCreateSheet,
    openEditSchedule,
    openReschedule,
    swapRescheduleTeams,
    closeFormSheet,
    resetGameForm,
    submitGameForm,
    onGamesChanged,
  };
}
