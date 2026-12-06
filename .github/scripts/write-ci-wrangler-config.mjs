// Writes apps/server/wrangler.ci.jsonc: the committed config with the container
// pointed at the image the Server image job pushed or found, so Deploy never builds one.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import { digestPattern, imagePath, registryHost, requireEnv } from "./registry.mjs";

const serverDir = join(dirname(fileURLToPath(import.meta.url)), "../../apps/server");
const sourcePath = join(serverDir, "wrangler.jsonc");
const targetPath = join(serverDir, "wrangler.ci.jsonc");

const digest = requireEnv("IMAGE_DIGEST", digestPattern);

const { config, error } = ts.parseConfigFileTextToJson(sourcePath, readFileSync(sourcePath, "utf8"));
if (error) fail(ts.flattenDiagnosticMessageText(error.messageText, "\n"));

const containers = config.containers ?? [];
if (containers.length !== 1) fail(`expected exactly one container in ${sourcePath}, found ${containers.length}`);
const [container] = containers;
delete container.image_build_context;
container.image = `${registryHost}/${imagePath}@${digest}`;

writeFileSync(targetPath, `${JSON.stringify(config, null, 2)}\n`);
console.log(`Wrote ${targetPath}; containers[0].image is ${container.image}`);

function fail(message) {
  console.error(`write-ci-wrangler-config: ${message}`);
  process.exit(1);
}
