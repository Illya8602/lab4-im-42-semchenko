import * as fs from "fs";
import { InputReader } from "../app/ports";

export class FileInputReader implements InputReader {
  constructor(private readonly filePath: string) {}

  read(): string {
    return fs.readFileSync(this.filePath, "utf-8");
  }
}
