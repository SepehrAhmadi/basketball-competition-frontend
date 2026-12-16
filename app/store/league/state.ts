import { ref } from "vue";

export function useLeagueState() {
  const loading = ref<boolean>(false);

  // Public registration editions slider
  const registrationList = ref<any[]>([]);
  const registrationListMeta = ref<any>(null);
  const registrationLoading = ref<boolean>(false);
  const registrationLoadingMore = ref<boolean>(false);
  const registrationInitialized = ref<boolean>(false);

  // Public league series list & detail
  const seriesList = ref<any[]>([]);
  const seriesListMeta = ref<any>(null);
  const seriesLatestSeason = ref<{ id: number; name: string } | null>(null);
  const seriesLoading = ref<boolean>(false);

  const seriesDetail = ref<any>(null);
  const seriesDetailLoading = ref<boolean>(false);

  // Profile: My series & My editions
  const mySeriesList = ref<any[]>([]);
  const mySeriesListMeta = ref<any>(null);
  const mySeriesLoading = ref<boolean>(false);
  const mySeriesLoadingMore = ref<boolean>(false);

  const myEditions = ref<any[]>([]);
  const myEditionsMeta = ref<any>(null);
  const myEditionsLoading = ref<boolean>(false);

  // Edition detail
  const leagueDetail = ref<any>(null);
  const leagueDetailLoading = ref<boolean>(false);

  // Edition team & roster
  const leagueTeamDetail = ref<any>(null);

  const myTeams = ref<any[]>([]);
  const myPendingRequests = ref<any[]>([]);
  const myTeamsEdition = ref<any>(null);
  const myTeamsMeta = ref<any>(null);
  const myTeamsLoading = ref<boolean>(false);

  const myEditionRequests = ref<any[]>([]);
  const myEditionRequestsLoading = ref<boolean>(false);

  const leagueTeams = ref<any[]>([]);
  const leagueTeamsMeta = ref<any>(null);

  const leagueMembers = ref<any[]>([]);
  const leagueMembersMeta = ref<any>(null);
  const leagueMembersCan = ref<any>(null);

  const eligibleTeams = ref<any[]>([]);
  const eligibleTeamsMeta = ref<any>(null);
  const eligibleTeamsLoading = ref<boolean>(false);
  const eligibleTeamsLoadingMore = ref<boolean>(false);

  const memberCandidates = ref<any[]>([]);
  const memberCandidatesMeta = ref<any>(null);

  return {
    loading,
    registrationList,
    registrationListMeta,
    registrationLoading,
    registrationLoadingMore,
    registrationInitialized,
    seriesList,
    seriesListMeta,
    seriesLatestSeason,
    seriesLoading,
    seriesDetail,
    seriesDetailLoading,
    mySeriesList,
    mySeriesListMeta,
    mySeriesLoading,
    mySeriesLoadingMore,
    myEditions,
    myEditionsMeta,
    myEditionsLoading,
    leagueDetail,
    leagueDetailLoading,
    leagueTeamDetail,
    myTeams,
    myPendingRequests,
    myTeamsEdition,
    myTeamsMeta,
    myTeamsLoading,
    myEditionRequests,
    myEditionRequestsLoading,
    leagueTeams,
    leagueTeamsMeta,
    leagueMembers,
    leagueMembersMeta,
    leagueMembersCan,
    eligibleTeams,
    eligibleTeamsMeta,
    eligibleTeamsLoading,
    eligibleTeamsLoadingMore,
    memberCandidates,
    memberCandidatesMeta,
  };
}
