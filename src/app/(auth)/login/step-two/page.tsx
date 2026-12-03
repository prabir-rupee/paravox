import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PasswordStepForm } from "@/components/auth/password-step-form";
import { isValidStepOneToken } from "@/lib/auth/passwords";

export default async function StepTwoPage() {
  const cookieStore = await cookies();
  if (!isValidStepOneToken(cookieStore.get("paravox_step_one")?.value)) {
    redirect("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <section className="w-full max-w-lg space-y-8 rounded border border-cyan-400/30 p-8 shadow-[0_0_40px_rgba(34,211,238,0.12)]">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Step two</p>
          <h1 className="text-4xl font-semibold tracking-wide">Verify access</h1>
          <p className="text-slate-300">Enter the second access key to continue.</p>
        </div>
        <PasswordStepForm step={2} />
      </section>
    </main>
  );
}
