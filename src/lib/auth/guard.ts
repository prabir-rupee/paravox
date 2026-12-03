import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { findValidSession, type SessionRecord } from "@/lib/auth/sessions";

export class UnauthorizedError extends Error {
  constructor() {
    super("Authentication required");
    this.name = "UnauthorizedError";
  }
}

export async function requireSession(): Promise<SessionRecord> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) throw new UnauthorizedError();

  const session = await findValidSession(token);
  if (!session) throw new UnauthorizedError();
  return session;
}
