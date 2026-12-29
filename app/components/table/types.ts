export interface DataTableHeader {
  title: string;
  key: string;
  align?: "start" | "center" | "end";
  sortable?: boolean;
  width?: string | number;
  minWidth?: string | number;
  headerClass?: string;
  cellClass?: string;
}

export interface DataTableOptions {
  page: number;
  itemsPerPage: number;
}
