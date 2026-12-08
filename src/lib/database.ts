import { spawnSync } from "child_process";
import path from "path";

export function databaseEnabled() {
  return Boolean(
    process.env.DB_HOST?.trim() &&
      process.env.DB_PORT?.trim() &&
      process.env.DB_NAME?.trim() &&
      process.env.DB_USER?.trim() &&
      process.env.DB_PASSWORD,
  );
}

export function callDatabase<T>(op: Record<string, unknown>): T | null {
  if (!databaseEnabled()) return null;
  const script = path.join(process.cwd(), "scripts", "cms-db.js");
  const result = spawnSync(process.execPath, [script], {
    input: JSON.stringify(op),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    cwd: process.cwd(),
    env: process.env,
  });
  const raw = result.stdout?.trim();
  if (result.status !== 0 || !raw) {
    console.error(result.stderr || raw || "The studio database could not be reached.");
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as { ok?: boolean; result?: T; error?: string };
    if (!parsed.ok) {
      console.error(parsed.error || "The studio database could not be reached.");
      return null;
    }
    return parsed.result as T;
  } catch {
    console.error(raw);
    return null;
  }
}
