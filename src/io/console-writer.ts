import { OutputWriter } from "../app/ports";

export class ConsoleOutputWriter implements OutputWriter {
  writeLine(text: string): void {
    console.log(text);
  }

  writeError(message: string): void {
    console.error(message);
  }
}
