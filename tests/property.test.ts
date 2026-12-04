import * as fc from "fast-check";
import { Board, Point, pointKey } from "../src/logic/board";
import { dropPiece, dropPieceSteps } from "../src/logic/game";

const boardArbitrary: fc.Arbitrary<Board> = fc
  .record({
    rows: fc.integer({ min: 4, max: 14 }),
    cols: fc.integer({ min: 3, max: 14 }),
    seedMask: fc.array(fc.boolean(), { minLength: 196, maxLength: 196 }),
    pieceOffsets: fc.array(fc.integer({ min: 0, max: 3 }), { minLength: 4, maxLength: 4 }),
    startColFactor: fc.double({ min: 0, max: 0.999, noNaN: true }),
    startRowFactor: fc.double({ min: 0, max: 0.999, noNaN: true }),
  })
  .map(({ rows, cols, seedMask, pieceOffsets, startColFactor, startRowFactor }) => {
    const bottomStart = Math.max(2, Math.floor(rows * 0.55));
    const landscape: Point[] = [];
    const landscapeSet = new Set<string>();

    let idx = 0;
    for (let r = bottomStart; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (seedMask[idx++ % seedMask.length]) {
          landscape.push({ row: r, col: c });
          landscapeSet.add(`${r}:${c}`);
        }
      }
    }

    const maxPieceRow = bottomStart - 1;
    const piece: Point[] = [
      {
        row: Math.floor(startRowFactor * Math.max(1, maxPieceRow)),
        col: Math.floor(startColFactor * cols),
      },
    ];

    const dirs = [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ];

    for (const dirIdx of pieceOffsets) {
      const base = piece[piece.length - 1];
      const d = dirs[dirIdx];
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
  });

describe("Property-based tests із бібліотекою fast-check", () => {
  test("інваріанти падіння та проміжних кроків виконуються для довільних полів", () => {
    fc.assert(
      fc.property(boardArbitrary, (initial) => {
        const final = dropPiece(initial);
        const steps = dropPieceSteps(initial);

        expect(final.rows).toBe(initial.rows);
        expect(final.cols).toBe(initial.cols);
        expect(final.landscape).toEqual(initial.landscape);
        expect(final.piece.length).toBe(initial.piece.length);

        const shiftRow = final.piece[0].row - initial.piece[0].row;
        expect(shiftRow).toBeGreaterThanOrEqual(0);
        expect(steps.length).toBe(shiftRow + 1);
        expect(steps[0]).toBe(initial);
        expect(steps[steps.length - 1]).toEqual(final);

        for (let i = 1; i < steps.length; i++) {
          for (let k = 0; k < initial.piece.length; k++) {
            expect(steps[i].piece[k].row - steps[i - 1].piece[k].row).toBe(1);
            expect(steps[i].piece[k].col).toBe(steps[i - 1].piece[k].col);
          }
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
      }),
      { seed: 42026, numRuns: 300 }
    );
  });
});
