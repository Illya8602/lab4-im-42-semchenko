export interface InputReader {
  read(): string;
}

export interface OutputWriter {
  writeLine(text: string): void;
  writeError(message: string): void;
}
