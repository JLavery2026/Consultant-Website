import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { SITE_PASSWORD, SITE_SESSION_KEY, ...deployEnv } = process.env;
const sessionKey = SITE_SESSION_KEY?.trim();

if (!SITE_PASSWORD || !/^[a-f0-9]{64}$/i.test(sessionKey ?? "")) {
  console.error("Set SITE_PASSWORD and SITE_SESSION_KEY in Cloudflare's production build secrets.");
  process.exit(1);
}

const temporaryDirectory = mkdtempSync(join(tmpdir(), "dentsu-gate-"));
try {
  const secretsPath = join(temporaryDirectory, "secrets.json");
  writeFileSync(secretsPath, JSON.stringify({ SITE_PASSWORD, SITE_SESSION_KEY: sessionKey }), { mode: 0o600 });
  const result = spawnSync("npx", ["--yes", "wrangler@4", "deploy", "--secrets-file", secretsPath], {
    env: deployEnv,
    stdio: "inherit",
  });
  if (result.error) console.error("Could not start Wrangler:", result.error.message);
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
