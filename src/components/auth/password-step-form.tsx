"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type PasswordStepFormProps = {
  step: 1 | 2;
};

export function PasswordStepForm({ step }: PasswordStepFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/auth/step-${step === 1 ? "one" : "two"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      const body = (await response.json()) as { error?: string; next?: string };
      if (!response.ok || !body.next) {
        setError(body.error ?? "Authentication failed");
        return;
      }
      router.push(body.next);
      router.refresh();
    } catch {
      setError("Unable to contact the authentication service");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <label htmlFor="password" className="text-sm font-medium">
        {step === 1 ? "First password" : "Second password"}
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={step === 1 ? "current-password" : "one-time-code"}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        maxLength={512}
        className="rounded border border-cyan-500/50 bg-black px-4 py-3 text-white outline-none transition focus:border-cyan-300"
      />
      {error ? <p role="alert" className="text-sm text-orange-300">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-cyan-400 px-4 py-3 font-semibold text-black disabled:opacity-50"
      >
        {isSubmitting ? "Checking…" : "Continue"}
      </button>
    </form>
  );
}
