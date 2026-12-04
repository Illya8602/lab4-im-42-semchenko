import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { runCli } from "../src/index";
import { ConsoleOutputWriter } from "../src/io/console-writer";
import { FileInputReader } from "../src/io/file-reader";

describe("I/O Layer — файлова система, CLI-аргументи та стандартний вивід", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tetris-io-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test("FileInputReader та ConsoleOutputWriter працюють коректно", () => {
    const filePath = path.join(tmpDir, "board.txt");
    fs.writeFileSync(filePath, "2 2\np.\n..", "utf-8");

    expect(new FileInputReader(filePath).read()).toBe("2 2\np.\n..");

    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
      const writer = new ConsoleOutputWriter();
      writer.writeLine("ok");
      writer.writeError("Error");
      expect(logSpy).toHaveBeenCalledWith("ok");
      expect(errSpy).toHaveBeenCalledWith("Error");
    } finally {
      logSpy.mockRestore();
      errSpy.mockRestore();
    }
  });

  test("runCli підтримує звичайний режим, --steps, -s та валідує прапорці", () => {
    const validFile = path.join(tmpDir, "input.txt");
    fs.writeFileSync(validFile, "3 3\n.p.\n...\n..#", "utf-8");

    const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
      expect(runCli([validFile])).toBe(0);
      expect(logSpy).toHaveBeenLastCalledWith("...\n...\n.p#");

      expect(runCli([validFile, "--steps"])).toBe(0);
      expect(logSpy).toHaveBeenLastCalledWith(
        ["STEP 0", ".p.", "...", "..#", "STEP 1", "...", ".p.", "..#", "STEP 2", "...", "...", ".p#"].join("\n")
      );

      expect(runCli(["-s", validFile])).toBe(0);
      expect(logSpy).toHaveBeenCalledTimes(3);

      expect(runCli([])).toBe(1);
      expect(runCli([validFile, "--unknown"])).toBe(1);
      expect(runCli([path.join(tmpDir, "missing.txt")])).toBe(1);
      expect(errSpy).toHaveBeenCalledTimes(3);
    } finally {
      logSpy.mockRestore();
      errSpy.mockRestore();
    }
  });
});
