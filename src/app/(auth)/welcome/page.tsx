import Image from "next/image";
import { redirect } from "next/navigation";
import { AccessGranted } from "@/components/auth/access-granted";
import { requireSession } from "@/lib/auth/guard";

export default async function WelcomePage() {
  try {
    await requireSession();
  } catch {
    redirect("/login");
  }

  return (
    <main className="welcome-screen">
      <AccessGranted />
      <div className="welcome-screen__photo-frame">
        <Image
          src="/api/auth/owner-photo"
          alt="Prabir"
          width={540}
          height={720}
          priority
          unoptimized
          className="welcome-screen__photo"
        />
      </div>
    </main>
  );
}
