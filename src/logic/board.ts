export interface Point {
  readonly row: number;
  readonly col: number;
}

export class Board {
  constructor(
    public readonly rows: number,
    public readonly cols: number,
    public readonly piece: readonly Point[],
    public readonly landscape: readonly Point[]
  ) {}
}

export function pointKey(p: Point): string {
  return `${p.row}:${p.col}`;
}
