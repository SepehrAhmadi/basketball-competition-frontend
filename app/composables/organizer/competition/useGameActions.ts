import { computed, ref } from "vue";
import type {
  EnterOrganizerGameResultPayload,
  OrganizerGameItem,
} from "~/store/organizer/games/state";
import type {
  GameActionKey,
  GameConfirmType,
  ResultFormState,
} from "./types";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGameForm } from "./useGameForm";
import type { useGamesList } from "./useGamesList";

export function useGameActions(
  ctx: CompetitionContext,
  _games: ReturnType<typeof useGamesList>,
  gameForm: ReturnType<typeof useGameForm>,
) {
  const { gameStore, handlerStore, selectedLeagueId } = ctx;
  const router = useRouter();

  const resultDialogOpen = ref(false);
  const resultTarget = ref<OrganizerGameItem | null>(null);
  const cancelDialogOpen = ref(false);
  const cancelTarget = ref<OrganizerGameItem | null>(null);
  const confirmOpen = ref(false);
  const confirmType = ref<GameConfirmType>("delete");
  const confirmTarget = ref<OrganizerGameItem | null>(null);
  const loading = computed(() => gameStore.submitting);

  const openResult = (game: OrganizerGameItem) => {
    resultTarget.value = game;
    resultDialogOpen.value = true;
  };

  const openCancel = (game: OrganizerGameItem) => {
    cancelTarget.value = game;
    cancelDialogOpen.value = true;
  };

  const openConfirm = (type: GameConfirmType, game: OrganizerGameItem) => {
    confirmType.value = type;
    confirmTarget.value = game;
    confirmOpen.value = true;
  };

  const handle = (key: GameActionKey, game: OrganizerGameItem) => {
    if (key === "scoresheet") {
      const leagueId = selectedLeagueId.value;
      if (!leagueId) return;
      void router.push({
        path: `/panel/organizer/competition/games/${game.id}`,
        query: {
          editionId: String(leagueId),
          from: ctx.activeView.value,
        },
      });
      return;
    }
    if (ctx.isSuspended.value) return;

    switch (key) {
      case "reschedule":
        return gameForm.openReschedule(game);
      case "schedule":
        return gameForm.openEditSchedule(game);
      case "result":
        return openResult(game);
      case "cancel":
        return openCancel(game);
      case "start":
      case "clear":
      case "delete":
        return openConfirm(key, game);
    }
  };

  const submitResult = async (form: ResultFormState): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    const game = resultTarget.value;
    if (!leagueId || !game) return;

    let body: EnterOrganizerGameResultPayload;
    if (form.type === "NORMAL") {
      const h = Number(form.homeScore);
      const a = Number(form.awayScore);
      if (
        form.homeScore === "" ||
        form.awayScore === "" ||
        !Number.isInteger(h) ||
        !Number.isInteger(a) ||
        h < 0 ||
        a < 0
      ) {
        handlerStore.setError("امتیازها باید عدد صحیح و غیرمنفی باشند.");
        return;
      }
      if (h === a) {
        handlerStore.setError("در بسکتبال نتیجه‌ی مساوی ثبت نمی‌شود.");
        return;
      }
      body = {
        resultType: "NORMAL",
        homeScore: h,
        awayScore: a,
        resultNote: form.note.trim() || null,
      };
    } else {
      if (!form.forfeitId) {
        handlerStore.setError("تیم فورفیت‌کننده را انتخاب کنید.");
        return;
      }
      body = {
        resultType: "FORFEIT",
        forfeitLeagueTeamId: form.forfeitId,
        resultNote: form.note.trim() || null,
      };
    }

    const ok = await gameStore.enterGameResult(leagueId, game.id, body);
    if (ok) {
      resultDialogOpen.value = false;
    }
    gameForm.onGamesChanged();
  };

  const submitCancel = async (reason: string): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    if (!leagueId || !cancelTarget.value) return;
    const ok = await gameStore.updateGameStatus(
      leagueId,
      cancelTarget.value.id,
      {
        status: "CANCELED",
        cancelReason: reason.trim() || null,
      },
    );
    if (ok) {
      cancelDialogOpen.value = false;
    }
    gameForm.onGamesChanged();
  };

  const confirmAction = async (): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    const game = confirmTarget.value;
    if (!leagueId || !game) return;

    const ok =
      confirmType.value === "start"
        ? await gameStore.updateGameStatus(leagueId, game.id, { status: "LIVE" })
        : confirmType.value === "clear"
          ? await gameStore.clearGameResult(leagueId, game.id)
          : await gameStore.deleteGame(leagueId, game.id);

    if (ok) {
      confirmOpen.value = false;
      confirmTarget.value = null;
    }
    gameForm.onGamesChanged();
  };

  const closeAll = () => {
    resultDialogOpen.value = false;
    resultTarget.value = null;
    cancelDialogOpen.value = false;
    cancelTarget.value = null;
    confirmOpen.value = false;
    confirmTarget.value = null;
  };

  return {
    resultDialogOpen,
    resultTarget,
    cancelDialogOpen,
    cancelTarget,
    confirmOpen,
    confirmType,
    confirmTarget,
    loading,
    handle,
    submitResult,
    submitCancel,
    confirmAction,
    closeAll,
    openResult,
    openCancel,
    openConfirm,
  };
}
