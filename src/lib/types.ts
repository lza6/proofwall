export type Status = "holds" | "waived";

export interface RedEvidence {
  file: string;
  defect: string;
  digest: string;
  exit: string;
  failLine: string;
  failing: string[];
}

export interface Mutation {
  killed: number | null;
  survived: number | null;
  invalid: number | null;
  planted: number | null;
  possible: number | null;
  seed: string | null;
  scoreKilled: number | null;
  scoreRan: number | null;
  pct: number | null;
  togetherWith: string | null;
  files: string[];
}

export interface Row {
  id: string;
  kind: string;
  property: string;
  covers: string[];
  coversHash: string;
  command: string;
  level: string;
  redPath: string;
  status: Status;
  checkedAt: string;
  commit: string;
  ranHash: string;
  red: RedEvidence | null;
  mutation: Mutation | null;
}

export interface Totals {
  rows: number;
  holds: number;
  waived: number;
  red: number;
  mutationReports: number;
  killed: number;
  ran: number;
  catchRate: number;
  independentKilled: number;
  independentRan: number;
  independentRate: number;
  reportCount: number;
  togetherCount: number;
}

export interface KindCount {
  key: string;
  count: number;
}

export interface LedgerData {
  source: string;
  commit: string;
  generatedAt: string;
  totals: Totals;
  kinds: KindCount[];
  rows: Row[];
}
