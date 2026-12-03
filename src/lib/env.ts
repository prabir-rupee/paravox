import "server-only";

import { z } from "zod";

const requiredSecret = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);
const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().url().optional(),
);

const environmentSchema = z.object({
  FIRST_PASSWORD: requiredSecret,
  SECOND_PASSWORD: requiredSecret,
  SESSION_SECRET: requiredSecret,
  VAULT_ENCRYPTION_KEY: requiredSecret,
  SETTINGS_ENCRYPTION_KEY: requiredSecret,
  SUPABASE_URL: z.string().trim().url(),
  SUPABASE_SECRET_KEY: requiredSecret,
  BLOB_STORAGE_LIMIT_BYTES: z.coerce.number().int().positive(),
  BLOB_STORE_ID: optionalString,
  BLOB_READ_WRITE_TOKEN: optionalString,
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GOOGLE_REFRESH_TOKEN: optionalString,
  AI_PROVIDER: z.enum(["gemini", "grok"]).default("gemini"),
  AI_MODEL: optionalString,
  GEMINI_API_KEY: optionalString,
  GROK_API_KEY: optionalString,
  RESEND_API_KEY: optionalString,
  RESEND_FROM_EMAIL: optionalString,
  DAILY_REPORT_EMAIL: optionalString,
  ENABLE_DAILY_REPORT: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
  DAILY_REPORT_TIME: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .default("08:00"),
  TIMEZONE: requiredSecret.default("Asia/Kolkata"),
  APP_URL: optionalUrl,
  CRON_SECRET: optionalString,
});

export type Environment = z.infer<typeof environmentSchema>;

export function parseEnvironment(input: Record<string, string | undefined>): Environment {
  const result = environmentSchema.safeParse(input);

  if (!result.success) {
    const fields = result.error.issues
      .map((issue) => issue.path.join(".") || "environment")
      .join(", ");

    throw new Error(`Invalid server environment configuration: ${fields}`);
  }

  return result.data;
}

export function getEnvironment(): Environment {
  return parseEnvironment(process.env);
}

export function isConfigured(value: string | undefined): boolean {
  return value !== undefined;
}
