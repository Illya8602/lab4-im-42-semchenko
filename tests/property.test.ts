import { Board, Point, pointKey } from "../src/logic/board";
import { dropPiece, formatBoard } from "../src/logic/game";

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function generateRandomBoard(seed: number): Board {
  const rand = createRng(seed);
  const rows = 4 + Math.floor(rand() * 12);
  const cols = 3 + Math.floor(rand() * 12);

  const landscape: Point[] = [];
  const landscapeSet = new Set<string>();
  const bottomStart = Math.max(2, Math.floor(rows * 0.55));

  for (let r = bottomStart; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() < 0.45) {
        landscape.push({ row: r, col: c });
        landscapeSet.add(`${r}:${c}`);
      }
    }
  }

  const piece: Point[] = [];
  const maxPieceRow = bottomStart - 1;
  const startRow = Math.floor(rand() * Math.max(1, maxPieceRow));
  const startCol = Math.floor(rand() * cols);
  piece.push({ row: startRow, col: startCol });

  for (let i = 0; i < 4; i++) {
    const base = piece[Math.floor(rand() * piece.length)];
    const dirs = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];
    const d = dirs[Math.floor(rand() * dirs.length)];
    const nr = base.row + d.row;
    const nc = base.col + d.col;
    const key = `${nr}:${nc}`;
    if (
      nr >= 0 &&
      nr <= maxPieceRow &&
      nc >= 0 &&
      nc < cols &&
      !landscapeSet.has(key) &&
      !piece.some((p) => p.row === nr && p.col === nc)
    ) {
      piece.push({ row: nr, col: nc });
    }
  }

  return new Board(rows, cols, piece, landscape);
}

describe("Property-based tests (1000 випадкових полів із фіксованим seed)", () => {
  test("усі інваріанти падіння фігури виконуються", () => {
    const ITERATIONS = 1000;
    const BASE_SEED = 42026;

    for (let i = 0; i < ITERATIONS; i++) {
      const seed = BASE_SEED + i;
      const initial = generateRandomBoard(seed);
      const final = dropPiece(initial);

      try {
        expect(final.rows).toBe(initial.rows);
        expect(final.cols).toBe(initial.cols);
        expect(final.landscape).toEqual(initial.landscape);
        expect(final.piece.length).toBe(initial.piece.length);

        const shiftRow = final.piece[0].row - initial.piece[0].row;
        expect(shiftRow).toBeGreaterThanOrEqual(0);
        for (let k = 0; k < initial.piece.length; k++) {
          expect(final.piece[k].row - initial.piece[k].row).toBe(shiftRow);
          expect(final.piece[k].col).toBe(initial.piece[k].col);
        }

        const landscapeSet = new Set(final.landscape.map(pointKey));
        for (const p of final.piece) {
          expect(p.row).toBeGreaterThanOrEqual(0);
          expect(p.row).toBeLessThan(final.rows);
          expect(p.col).toBeGreaterThanOrEqual(0);
          expect(p.col).toBeLessThan(final.cols);
          expect(landscapeSet.has(pointKey(p))).toBe(false);
        }

        expect(dropPiece(final)).toBe(final);
      } catch (err) {
        throw new Error(`Property failed for seed=${seed}\n${formatBoard(initial)}\n${String(err)}`);
      }
    }
  });
});
