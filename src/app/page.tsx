export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <section className="w-full max-w-2xl space-y-6 border border-cyan-400/30 bg-slate-950/70 p-8 shadow-[0_0_40px_rgba(34,211,238,0.12)] sm:p-12">
        <p className="hud-label">Private vault foundation</p>
        <h1 className="hud-display text-5xl font-semibold text-white sm:text-7xl">PARAVOX</h1>
        <p className="max-w-lg text-lg text-slate-300">A private, single-owner space for your files, notes, credentials, and memories.</p>
        <a className="inline-flex bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300" href="/login">
          Enter vault
        </a>
      </section>
    </main>
  );
}
