import { ref } from "vue";

export function useDropdownState() {
  const seasonOptions = ref<any[]>([]);
  const ageCategoryOptions = ref<any[]>([]);
  const seriesOptions = ref<
    Array<{ value: number; label: string; ageCategoryId?: number }>
  >([]);
  const editionOptions = ref<
    Array<{
      value: number;
      label: string;
      seriesId?: number;
      seasonId?: number;
      ageCategoryId?: number;
    }>
  >([]);

  return {
    seasonOptions,
    ageCategoryOptions,
    seriesOptions,
    editionOptions,
  };
}
