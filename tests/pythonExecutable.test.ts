import { describe, expect, it } from "vitest";
import { resolvePythonExecutable } from "../server/utils/pythonExecutable.ts";

const EMBEDDED = "C:\\A\\ComfyUI_windows_portable\\python_embeded\\python.exe";

describe("resolvePythonExecutable", () => {
  it("prefers the PYTHON_EXECUTABLE environment variable", () => {
    expect(resolvePythonExecutable({ PYTHON_EXECUTABLE: "/opt/venv/bin/python" }, "linux", () => true)).toBe(
      "/opt/venv/bin/python"
    );
  });

  it("ignores a blank PYTHON_EXECUTABLE value", () => {
    expect(resolvePythonExecutable({ PYTHON_EXECUTABLE: "   " }, "linux", () => false)).toBe("python3");
  });

  it("uses the embedded ComfyUI Python on Windows only when it exists", () => {
    expect(resolvePythonExecutable({}, "win32", (p) => p === EMBEDDED)).toBe(EMBEDDED);
    expect(resolvePythonExecutable({}, "win32", () => false)).toBe("python");
  });

  it("falls back to python3 on Linux and macOS", () => {
    expect(resolvePythonExecutable({}, "linux", () => false)).toBe("python3");
    expect(resolvePythonExecutable({}, "darwin", () => false)).toBe("python3");
  });
});
