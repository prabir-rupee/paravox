import "server-only";

import { getEnvironment } from "@/lib/env";

export function hasValidOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const configuredAppUrl = getEnvironment().APP_URL;
  if (configuredAppUrl) return origin === configuredAppUrl.replace(/\/$/, "");

  return origin === new URL(request.url).origin;
}
