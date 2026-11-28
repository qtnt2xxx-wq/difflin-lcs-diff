declare module "difflin" {
  export interface DiffOp { t: "same" | "add" | "del"; s: string }
  export interface DiffStats { added: number; removed: number; same: number }
  export interface HtmlOptions { escape?: boolean }
  export function diffLines(a: string | null | undefined, b: string | null | undefined): DiffOp[];
  export function stats(ops: DiffOp[]): DiffStats;
  export function toText(ops: DiffOp[]): string;
  export function toHtml(ops: DiffOp[], options?: HtmlOptions): string;
}
