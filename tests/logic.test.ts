import { dropPiece, formatBoard, parseBoard, stepDown } from "../src/logic/game";

describe("Logical Layer — приклади з умови та крайові випадки", () => {
  test("приклад 1 з PDF (7x8)", () => {
    const input = [
      "7 8",
      "..p.....",
      ".ppp....",
      "..p.....",
      "........",
      "...#....",
      "...#...#",
      "#..#####",
    ].join("\n");

    const expected = [
      "........",
      "........",
      "..p.....",
      ".ppp....",
      "..p#....",
      "...#...#",
      "#..#####",
    ].join("\n");

    expect(formatBoard(dropPiece(parseBoard(input)))).toBe(expected);
  });

  test("приклад 2 з PDF (5x6)", () => {
    const input = [
      "5 6",
      "..p...",
      "##p.##",
      "##pp##",
      "##..##",
      "##..##",
    ].join("\n");

    const expected = [
      "......",
      "##..##",
      "##p.##",
      "##p.##",
      "##pp##",
    ].join("\n");

    expect(formatBoard(dropPiece(parseBoard(input)))).toBe(expected);
  });

  test("крайові випадки: падіння до дна без ландшафту, вже на дні, поле 1x1", () => {
    const noLandscape = ["3 3", ".p.", "...", "..."].join("\n");
    expect(formatBoard(dropPiece(parseBoard(noLandscape)))).toBe(["...", "...", ".p."].join("\n"));

    const alreadyLanded = ["2 2", "..", "p#"].join("\n");
    const board = parseBoard(alreadyLanded);
    expect(stepDown(board)).toBe(board);

    const singleCell = ["1 1", "p"].join("\n");
    expect(formatBoard(dropPiece(parseBoard(singleCell)))).toBe("p");
  });

  test("некоректний ввід у parseBoard викидає помилку", () => {
    expect(() => parseBoard("")).toThrow();
    expect(() => parseBoard("3\n...\n.p.\n...")).toThrow();
    expect(() => parseBoard("0 3\n...")).toThrow();
    expect(() => parseBoard("-2 3\n...\n...")).toThrow();
    expect(() => parseBoard("3 3\n.p.\n...")).toThrow();
    expect(() => parseBoard("2 3\n.p.\n....")).toThrow();
    expect(() => parseBoard("2 2\n.x\n..")).toThrow();
    expect(() => parseBoard("2 2\n..\n.#")).toThrow();
  });
});

import { dropPieceSteps, formatSteps } from "../src/logic/game";

describe("Logical Layer — режим виводу всіх кроків (Tetris++)", () => {
  test("приклад з PDF (7x8) із STEP 0, STEP 1, STEP 2", () => {
    const input = [
      "7 8",
      "..p.....",
      ".ppp....",
      "..p.....",
      "........",
      "...#....",
      "...#...#",
      "#..#####",
    ].join("\n");

    const expected = [
      "STEP 0",
      "..p.....",
      ".ppp....",
      "..p.....",
      "........",
      "...#....",
      "...#...#",
      "#..#####",
      "STEP 1",
      "........",
      "..p.....",
      ".ppp....",
      "..p.....",
      "...#....",
      "...#...#",
      "#..#####",
      "STEP 2",
      "........",
      "........",
      "..p.....",
      ".ppp....",
      "..p#....",
      "...#...#",
      "#..#####",
    ].join("\n");

    expect(formatSteps(dropPieceSteps(parseBoard(input)))).toBe(expected);
  });

  test("якщо фігура вже на поверхні, повертається лише STEP 0", () => {
    const input = ["2 2", "..", "p#"].join("\n");
    expect(formatSteps(dropPieceSteps(parseBoard(input)))).toBe("STEP 0\n..\np#");
  });
});
