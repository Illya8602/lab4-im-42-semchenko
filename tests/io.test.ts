import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { runCli } from "../src/index";
import { ConsoleOutputWriter } from "../src/io/console-writer";
import { FileInputReader } from "../src/io/file-reader";

describe("I/O Layer — файлова система та стандартний вивід", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tetris-io-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test("FileInputReader зчитує файл, а ConsoleOutputWriter друкує у stdout/stderr", () => {
    const filePath = path.join(tmpDir, "board.txt");
    fs.writeFileSync(filePath, "2 2\np.\n..", "utf-8");

    const reader = new FileInputReader(filePath);
    expect(reader.read()).toBe("2 2\np.\n..");

    const origLog = console.log;
    const origErr = console.error;
    const logs: string[] = [];
    const errs: string[] = [];
    console.log = (msg: string) => logs.push(msg);
    console.error = (msg: string) => errs.push(msg);

    try {
      const writer = new ConsoleOutputWriter();
      writer.writeLine("hello");
      writer.writeError("Error");
    } finally {
      console.log = origLog;
      console.error = origErr;
    }

    expect(logs).toEqual(["hello"]);
    expect(errs).toEqual(["Error"]);
  });

  test("runCli виконує повний цикл з реальним файлом і обробляє помилки CLI", () => {
    const validFile = path.join(tmpDir, "input.txt");
    fs.writeFileSync(validFile, "3 3\n.p.\n...\n..#", "utf-8");

    const origLog = console.log;
    const origErr = console.error;
    const logs: string[] = [];
    const errs: string[] = [];
    console.log = (msg: string) => logs.push(msg);
    console.error = (msg: string) => errs.push(msg);

    try {
      expect(runCli([validFile])).toBe(0);
      expect(logs).toEqual(["...\n...\n.p#"]);

      expect(runCli([])).toBe(1);
      expect(runCli([path.join(tmpDir, "missing.txt")])).toBe(1);
      expect(errs).toEqual(["Error", "Error"]);
    } finally {
      console.log = origLog;
      console.error = origErr;
    }
  });
});
