export const registryHost = "registry.cloudflare.com";
export const digestPattern = /^sha256:[a-f0-9]{64}$/;

export function requireEnv(name, pattern) {
  const value = process.env[name] ?? "";
  if (!pattern.test(value)) throw new Error(`${name} must match ${pattern}`);
  return value;
}

export const accountId = requireEnv("CLOUDFLARE_ACCOUNT_ID", /^[a-f0-9]{32}$/);
export const repository = requireEnv("CONTAINER_IMAGE", /^[a-z0-9]+(?:[._-]+[a-z0-9]+)*$/);
export const imagePath = `${accountId}/${repository}`;
