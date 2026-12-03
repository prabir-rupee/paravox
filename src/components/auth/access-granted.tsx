export function AccessGranted() {
  return (
    <div className="access-granted" role="status" aria-live="polite">
      <p className="access-granted__eyebrow">PARAVOX SECURITY SYSTEM</p>
      <h1 className="access-granted__title">ACCESS GRANTED</h1>
      <p className="access-granted__message">Welcome back, Prabir.</p>
    </div>
  );
}
