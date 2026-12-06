import { execFileSync } from "node:child_process";

export const E2E_DATABASE_URL =
  "mongodb://localhost:27017/audiophile-e2e?replicaSet=rs0&directConnection=true";

if (import.meta.main) {
  execFileSync("pnpm", ["--filter", "@repo/database", "run", "db:seed"], {
    env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL },
    stdio: "inherit",
  });
}
