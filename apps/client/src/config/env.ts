import { AppError, ErrorCode } from "@repo/domain";
import * as z from "zod";

const EnvSchema = z.object({
  API_URL: z.string().min(1, "API_URL is required"),
  MODE: z.enum(["development", "production"]),
});

type Env = z.infer<typeof EnvSchema>;

let validatedEnv: Env | null = null;

export function getEnv(): Env {
  if (validatedEnv) return validatedEnv;

  const extractedEnvVars = Object.entries(import.meta.env).reduce<
    Record<string, string>
  >((acc, curr) => {
    const [key, value] = curr;
    if (key.startsWith("VITE_APP_")) {
      acc[key.replace("VITE_APP_", "")] = value;
    } else {
      acc[key] = value;
    }
    return acc;
  }, {});

  const parsedEnv = EnvSchema.safeParse(extractedEnvVars);

  if (!parsedEnv.success) {
    throw new AppError(
      `Invalid environment configuration: ${z.prettifyError(parsedEnv.error)}`,
      ErrorCode.INTERNAL_ERROR,
    );
  }
  validatedEnv = parsedEnv.data;
  return validatedEnv;
}
