import { InputReader, OutputWriter } from "../src/app/ports";
import { TetrisRunner } from "../src/app/runner";

class MockInputReader implements InputReader {
  public readCount = 0;

  constructor(
    private readonly content: string,
    private readonly shouldThrow = false
  ) {}

  read(): string {
    this.readCount += 1;
    if (this.shouldThrow) {
      throw new Error("Simulated IO failure");
    }
    return this.content;
  }
}

class MockOutputWriter implements OutputWriter {
  public readonly lines: string[] = [];
  public readonly errors: string[] = [];

  writeLine(text: string): void {
    this.lines.push(text);
  }

  writeError(message: string): void {
    this.errors.push(message);
  }
}

describe("Communication Layer — DI та власноруч створені mock-класи", () => {
  test("передає дані з InputReader у логіку та пише результат в OutputWriter", () => {
    const reader = new MockInputReader(["3 3", ".p.", "...", ".#."].join("\n"));
    const writer = new MockOutputWriter();
    const runner = new TetrisRunner(reader, writer);

    expect(runner.run()).toBe(true);
    expect(reader.readCount).toBe(1);
    expect(writer.lines).toEqual([["...", ".p.", ".#."].join("\n")]);
    expect(writer.errors).toEqual([]);
  });

  test("при некоректному форматі поля виводить повідомлення про помилку без деталей", () => {
    const reader = new MockInputReader("3 3\ninvalid_grid");
    const writer = new MockOutputWriter();
    const runner = new TetrisRunner(reader, writer);

    expect(runner.run()).toBe(false);
    expect(reader.readCount).toBe(1);
    expect(writer.lines).toEqual([]);
    expect(writer.errors).toEqual(["Error"]);
  });

  test("при помилці читання з InputReader перехоплює виняток і пише Error", () => {
    const reader = new MockInputReader("", true);
    const writer = new MockOutputWriter();
    const runner = new TetrisRunner(reader, writer);

    expect(runner.run()).toBe(false);
    expect(reader.readCount).toBe(1);
    expect(writer.lines).toEqual([]);
    expect(writer.errors).toEqual(["Error"]);
  });
});
