import { ref } from "vue";

export function useBaseState() {
  const loading = ref<boolean>(false);
  const seasons = ref<any>(null);

  return {
    loading,
    seasons,
  };
}
