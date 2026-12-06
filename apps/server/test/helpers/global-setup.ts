import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import yaml from "js-yaml";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import type { TestProject } from "vitest/node";
import { workerDatabaseUrl } from "./worker-database-url.js";

const run = promisify(execFile);

function mongodbVersion(): string {
  const compose = yaml.load(
    readFileSync(
      new URL("../../../../docker-compose.yml", import.meta.url),
      "utf8",
    ),
  ) as { services: { mongodb: { image: string } } };
  const image = compose.services.mongodb.image;
  const match = /^mongo:(\d+\.\d+\.\d+)$/.exec(image);
  if (!match) throw new Error(`Expected a pinned MongoDB image, got ${image}`);
  return match[1];
}

declare module "vitest" {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

// Prisma refuses to talk to a standalone mongod, so the in-memory server has to
// be a replica set even though a single node is all the suite needs.
const startDatabase = () =>
  MongoMemoryReplSet.create({
    binary: { version: mongodbVersion() },
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });

// MongoDB creates collections on first write, but the unique indexes only exist
// once the schema is pushed - and tests assert on the 409 they raise.
const pushSchema = (databaseUrl: string) =>
  run(
    "pnpm",
    [
      "--filter",
      "@repo/database",
      "exec",
      "prisma",
      "db",
      "push",
      "--skip-generate",
    ],
    {
      cwd: fileURLToPath(new URL("../../../..", import.meta.url)),
      // `prisma.config.ts` loads dotenv, and the package's own `.env` could
      // point anywhere. Pointing dotenv at nothing keeps it out of reach
      // rather than trusting it not to override.
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        DOTENV_CONFIG_PATH: "/dev/null",
      },
    },
  );

// One database per worker, so test files can truncate theirs side by side.
const pushWorkerSchemas = (baseUrl: string, workers: number) =>
  Promise.all(
    Array.from({ length: workers }, (_, index) =>
      pushSchema(workerDatabaseUrl(baseUrl, index + 1)),
    ),
  );

export default async function setup({ provide, config }: TestProject) {
  // Never DATABASE_URL: CI sets that, and a local `.env` could aim it anywhere.
  const externalDatabaseUrl = process.env.TEST_DATABASE_URL;
  if (externalDatabaseUrl) {
    await pushWorkerSchemas(externalDatabaseUrl, config.maxWorkers).catch(
      (cause: unknown) => {
        throw new Error(
          "TEST_DATABASE_URL is set but the schema push to it failed. Is that database running? Start the local one with `pnpm db:up`.",
          { cause },
        );
      },
    );
    provide("databaseUrl", externalDatabaseUrl);
    return;
  }

  const replSet = await startDatabase();
  const databaseUrl = replSet.getUri();

  await pushWorkerSchemas(databaseUrl, config.maxWorkers);
  provide("databaseUrl", databaseUrl);

  return async () => {
    await replSet.stop();
  };
}
