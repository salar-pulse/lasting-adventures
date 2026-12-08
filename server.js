const { spawn, spawnSync } = require("node:child_process");
const path = require("node:path");

function prepareDatabase() {
  if (!process.env.DB_HOST || !process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASSWORD) return;
  const result = spawnSync(process.execPath, [path.join(__dirname, "scripts", "cms-db.js")], {
    input: JSON.stringify({ op: "schema" }),
    encoding: "utf8",
    cwd: __dirname,
    env: process.env,
  });
  if (result.status !== 0) console.error(result.stderr || result.stdout || "Database schema could not be created.");
  else console.log("Database schema is ready.");
}

prepareDatabase();

const port = process.env.PORT || "3000";
const nextBin = path.join(__dirname, "node_modules", "next", "dist", "bin", "next");

const child = spawn(process.execPath, [nextBin, "start", "-H", "0.0.0.0", "-p", String(port)], {
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
