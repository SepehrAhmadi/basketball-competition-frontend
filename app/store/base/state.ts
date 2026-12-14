import { ref } from "vue";

export function useBaseState() {
  const loading = ref<boolean>(false);
  const roles = ref<any>(null);
  const coachDegree = ref<any>(null);
  const refereeDegrees = ref<any>(null);
  const playerPositions = ref<{ value: string; label: string }[]>([]);
  const seasons = ref<any>(null);
  const ageCategories = ref<{ value: number; label: string }[]>([]);

  return {
    loading,
    roles,
    coachDegree,
    refereeDegrees,
    playerPositions,
    seasons,
    ageCategories,
  };
}
