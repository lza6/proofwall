export type SortKey = "ledger" | "rate-asc" | "rate-desc" | "recent";

export interface FilterState {
  query: string;
  kind: string;
  sort: SortKey;
}

export const EMPTY_FILTER: FilterState = {
  query: "",
  kind: "all",
  sort: "ledger",
};
