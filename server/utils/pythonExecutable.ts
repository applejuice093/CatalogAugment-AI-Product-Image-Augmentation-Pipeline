import fs from "node:fs";

/** Embedded Python shipped with the Windows portable ComfyUI build used during development. */
const EMBEDDED_WINDOWS_PYTHON = "C:\\A\\ComfyUI_windows_portable\\python_embeded\\python.exe";

/**
 * Resolve the Python interpreter used for the backend's Python bridge scripts
 * (RMBG-1.4 segmentation, perspective transforms, Albumentations, PyTorch embeddings).
 *
 * Several services previously defaulted to a hard-coded Windows path, so on Linux
 * and macOS every bridge failed with ENOENT and silently fell back to native code.
 *
 * Priority:
 *   1. `PYTHON_EXECUTABLE` environment variable, when set
 *   2. the embedded ComfyUI Python, only if that file actually exists
 *   3. `python` on Windows, `python3` elsewhere
 */
export function resolvePythonExecutable(
  env: NodeJS.ProcessEnv = process.env,
  platform: NodeJS.Platform = process.platform,
  fileExists: (p: string) => boolean = fs.existsSync
): string {
  const configured = env.PYTHON_EXECUTABLE?.trim();
  if (configured) return configured;
  if (platform === "win32" && fileExists(EMBEDDED_WINDOWS_PYTHON)) return EMBEDDED_WINDOWS_PYTHON;
  return platform === "win32" ? "python" : "python3";
}
