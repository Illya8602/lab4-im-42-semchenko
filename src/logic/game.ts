import { Board, Point, pointKey } from "./board";

export function parseBoard(raw: string): Board {
  const lines = raw.replace(/\r\n/g, "\n").trimEnd().split("\n");
  if (lines.length < 2) throw new Error("Invalid input");

  const headerParts = lines[0].trim().split(" ");
  if (headerParts.length !== 2) throw new Error("Invalid header");

  const rows = Number(headerParts[0]);
  const cols = Number(headerParts[1]);
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows <= 0 || cols <= 0) {
    throw new Error("Invalid dimensions");
  }

  const gridLines = lines.slice(1);
  if (gridLines.length !== rows) throw new Error("Row count mismatch");

  const piece: Point[] = [];
  const landscape: Point[] = [];

  for (let r = 0; r < rows; r++) {
    const line = gridLines[r];
    if (line.length !== cols) throw new Error("Column count mismatch");
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (ch === "p") piece.push({ row: r, col: c });
      else if (ch === "#") landscape.push({ row: r, col: c });
      else if (ch !== ".") throw new Error("Invalid cell character");
    }
  }

  if (piece.length === 0) throw new Error("No piece on board");
  return new Board(rows, cols, piece, landscape);
}

export function stepDown(board: Board): Board {
  const landscapeSet = new Set(board.landscape.map(pointKey));
  const nextPiece: Point[] = [];

  for (const p of board.piece) {
    const nextRow = p.row + 1;
    if (nextRow >= board.rows || landscapeSet.has(`${nextRow}:${p.col}`)) {
      return board;
    }
    nextPiece.push({ row: nextRow, col: p.col });
  }

  return new Board(board.rows, board.cols, nextPiece, board.landscape);
}

export function dropPiece(board: Board): Board {
  let current = board;
  while (true) {
    const next = stepDown(current);
    if (next === current) return current;
    current = next;
  }
}

export function formatBoard(board: Board): string {
  const grid: string[][] = Array.from({ length: board.rows }, () =>
    Array.from({ length: board.cols }, () => ".")
  );
  for (const l of board.landscape) grid[l.row][l.col] = "#";
  for (const p of board.piece) grid[p.row][p.col] = "p";
  return grid.map((row) => row.join("")).join("\n");
}

export function dropPieceSteps(board: Board): Board[] {
  const steps: Board[] = [board];
  let current = board;
  while (true) {
    const next = stepDown(current);
    if (next === current) return steps;
    steps.push(next);
    current = next;
  }
}

export function formatSteps(steps: readonly Board[]): string {
  return steps.map((b, idx) => `STEP ${idx}\n${formatBoard(b)}`).join("\n");
}
