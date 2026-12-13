export interface GameScoreLike {
  status: string;
  homeScore?: number | null;
  awayScore?: number | null;
  winnerLeagueTeamId?: number | null;
  homeTeam?: { leagueTeamId?: number | null };
  awayTeam?: { leagueTeamId?: number | null };
}

export interface CrossLeagueNavigableGame {
  id: number;
  league?: {
    seriesId?: number | null;
    editionId?: number | null;
  } | null;
  leagueEditionId?: number | null;
}

export const GAME_STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "برنامه‌ریزی‌شده",
  LIVE: "در حال برگزاری",
  FINISHED: "تمام‌شده",
  CANCELED: "کنسل‌شده",
};

export function useGameFormatters() {
  const getGameStatusLabel = (status: string): string =>
    GAME_STATUS_LABELS[status] ?? status;

  const getGameStatusClass = (status: string): string => {
    switch (status) {
      case "LIVE":
        return "bg-sport-accent/12 text-sport-accent ring-1 ring-inset ring-sport-accent/25 dark:bg-sport-accent/20 dark:text-orange-300 dark:ring-sport-accent/35";
      case "FINISHED":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
      case "CANCELED":
        return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400";
      default:
        return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400";
    }
  };

  const getPeriodLabel = (period?: number | null): string => {
    if (!period) return "";
    return period <= 4 ? `Q${period}` : `OT${period - 4}`;
  };

  const hasGameScore = (game: GameScoreLike | null | undefined): boolean =>
    Boolean(
      game &&
        (game.status === "FINISHED" || game.status === "LIVE") &&
        game.homeScore !== null &&
        game.homeScore !== undefined &&
        game.awayScore !== null &&
        game.awayScore !== undefined,
    );

  const getGameScoreClass = (
    game: GameScoreLike | null | undefined,
    side: "home" | "away",
  ): string => {
    if (
      !game ||
      game.winnerLeagueTeamId === null ||
      game.winnerLeagueTeamId === undefined
    ) {
      if (game?.status === "LIVE") {
        return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
      }
      return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
    }

    const team = side === "home" ? game.homeTeam : game.awayTeam;
    const isWinner =
      Number(game.winnerLeagueTeamId) === Number(team?.leagueTeamId);

    return isWinner
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
      : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  };

  const navigateToCrossLeagueGame = (game: CrossLeagueNavigableGame) => {
    const seriesId = game.league?.seriesId;
    const editionId = game.league?.editionId ?? game.leagueEditionId;
    if (!seriesId || !game.id) return;
    return navigateTo({
      path: `/competitions/${seriesId}/games/${game.id}`,
      ...(editionId ? { query: { editionId: String(editionId) } } : {}),
    });
  };

  return {
    getGameStatusLabel,
    getGameStatusClass,
    getPeriodLabel,
    hasGameScore,
    getGameScoreClass,
    navigateToCrossLeagueGame,
  };
}
