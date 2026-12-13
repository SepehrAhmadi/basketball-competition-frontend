import { ref } from "vue";

export function useDropdownState() {
  const seasonOptions = ref<any[]>([]);
  const ageCategoryOptions = ref<any[]>([]);
  const seriesOptions = ref<
    Array<{ value: number; label: string; ageCategoryId?: number }>
  >([]);

  return {
    seasonOptions,
    ageCategoryOptions,
    seriesOptions,
  };
}
