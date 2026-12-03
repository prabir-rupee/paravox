import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { requireSession, UnauthorizedError } from "@/lib/auth/guard";

export async function GET() {
  try {
    await requireSession();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to load image" }, { status: 503 });
  }

  try {
    const image = await readFile(join(process.cwd(), "private", "owner-welcome.jpeg"));
    return new NextResponse(image, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "image/jpeg",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Welcome image unavailable" }, { status: 404 });
  }
}
