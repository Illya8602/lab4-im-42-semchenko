import { InputReader, OutputWriter } from "../src/app/ports";
import { TetrisRunner } from "../src/app/runner";

describe("Communication Layer — DI та mock-обʼєкти бібліотеки Jest", () => {
  let mockReader: jest.Mocked<InputReader>;
  let mockWriter: jest.Mocked<OutputWriter>;

  beforeEach(() => {
    mockReader = {
      read: jest.fn(),
    };
    mockWriter = {
      writeLine: jest.fn(),
      writeError: jest.fn(),
    };
  });

  test("у стандартному режимі виводить лише фінальний екран", () => {
    mockReader.read.mockReturnValue(["3 3", ".p.", "...", ".#."].join("\n"));
    const runner = new TetrisRunner(mockReader, mockWriter);

    expect(runner.run()).toBe(true);
    expect(mockReader.read).toHaveBeenCalledTimes(1);
    expect(mockWriter.writeLine).toHaveBeenCalledTimes(1);
    expect(mockWriter.writeLine).toHaveBeenCalledWith(["...", ".p.", ".#."].join("\n"));
    expect(mockWriter.writeError).not.toHaveBeenCalled();
  });

  test("у режимі showSteps=true виводить усі кроки від STEP 0 до фінального", () => {
    mockReader.read.mockReturnValue(["3 3", ".p.", "...", ".#."].join("\n"));
    const runner = new TetrisRunner(mockReader, mockWriter);

    expect(runner.run(true)).toBe(true);
    expect(mockReader.read).toHaveBeenCalledTimes(1);
    expect(mockWriter.writeLine).toHaveBeenCalledWith(
      ["STEP 0", ".p.", "...", ".#.", "STEP 1", "...", ".p.", ".#."].join("\n")
    );
    expect(mockWriter.writeError).not.toHaveBeenCalled();
  });

  test("при некоректному полі або помилці читання пише Error без деталей", () => {
    mockReader.read.mockReturnValueOnce("bad_input");
    const runner = new TetrisRunner(mockReader, mockWriter);
    expect(runner.run(true)).toBe(false);

    mockReader.read.mockImplementationOnce(() => {
      throw new Error("Disk failure");
    });
    expect(runner.run(false)).toBe(false);

    expect(mockWriter.writeLine).not.toHaveBeenCalled();
    expect(mockWriter.writeError).toHaveBeenCalledTimes(2);
    expect(mockWriter.writeError).toHaveBeenNthCalledWith(1, "Error");
    expect(mockWriter.writeError).toHaveBeenNthCalledWith(2, "Error");
  });
});
