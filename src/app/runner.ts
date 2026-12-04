import { dropPiece, dropPieceSteps, formatBoard, formatSteps, parseBoard } from "../logic/game";
import { InputReader, OutputWriter } from "./ports";

export class TetrisRunner {
  constructor(
    private readonly reader: InputReader,
    private readonly writer: OutputWriter
  ) {}

  run(showSteps = false): boolean {
    try {
      const rawInput = this.reader.read();
      const initialBoard = parseBoard(rawInput);
      if (showSteps) {
        const steps = dropPieceSteps(initialBoard);
        this.writer.writeLine(formatSteps(steps));
      } else {
        const finalBoard = dropPiece(initialBoard);
        this.writer.writeLine(formatBoard(finalBoard));
      }
      return true;
    } catch {
      this.writer.writeError("Error");
      return false;
    }
  }
}
