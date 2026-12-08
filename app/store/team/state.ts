import { ref } from "vue";

export function useTeamState() {
  const loading = ref<boolean>(false);

  const teamList = ref<any[]>([]);
  const teamListMeta = ref<any>(null);
  const teamDetail = ref<any>(null);

  const roster = ref<any[]>([]);
  const coachRoster = ref<any>(null);
  const coachRosterMeta = ref<any>(null);
  const coachRosterLoading = ref<boolean>(false);
  const coachRosterLoadingMore = ref<boolean>(false);
  const playerRoster = ref<any>(null);
  const playerRosterMeta = ref<any>(null);
  const playerRosterLoading = ref<boolean>(false);
  const playerRosterLoadingMore = ref<boolean>(false);

  return {
    loading,
    teamList,
    teamListMeta,
    teamDetail,
    roster,
    coachRoster,
    coachRosterMeta,
    coachRosterLoading,
    coachRosterLoadingMore,
    playerRoster,
    playerRosterMeta,
    playerRosterLoading,
    playerRosterLoadingMore,
  };
}
