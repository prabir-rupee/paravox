import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hasValidOrigin } from "@/lib/auth/origin";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { revokeSession } from "@/lib/auth/sessions";

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ error: "Request rejected" }, { status: 403 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) await revokeSession(token);

  const response = NextResponse.json({ next: "/login" });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  response.cookies.set("paravox_step_one", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/login",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
