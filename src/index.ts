import { TetrisRunner } from "./app/runner";
import { ConsoleOutputWriter } from "./io/console-writer";
import { FileInputReader } from "./io/file-reader";

export function runCli(args: string[]): number {
  const writer = new ConsoleOutputWriter();
  let showSteps = false;
  const positional: string[] = [];

  for (const arg of args) {
    if (arg === "--steps" || arg === "-s") {
      showSteps = true;
    } else if (arg.startsWith("-")) {
      writer.writeError("Error");
      return 1;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1 || positional[0].trim() === "") {
    writer.writeError("Error");
    return 1;
  }

  const reader = new FileInputReader(positional[0]);
  const runner = new TetrisRunner(reader, writer);
  return runner.run(showSteps) ? 0 : 1;
}

if (require.main === module) {
  process.exitCode = runCli(process.argv.slice(2));
}
