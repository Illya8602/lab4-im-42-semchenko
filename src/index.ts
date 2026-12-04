import { TetrisRunner } from "./app/runner";
import { ConsoleOutputWriter } from "./io/console-writer";
import { FileInputReader } from "./io/file-reader";

export function runCli(args: string[]): number {
  const writer = new ConsoleOutputWriter();
  if (args.length !== 1 || args[0].trim() === "") {
    writer.writeError("Error");
    return 1;
  }

  const reader = new FileInputReader(args[0]);
  const runner = new TetrisRunner(reader, writer);
  return runner.run() ? 0 : 1;
}

if (require.main === module) {
  process.exitCode = runCli(process.argv.slice(2));
}
