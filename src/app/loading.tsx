export default function Loading() {
  return (
    <main className="flex min-h-[60dvh] flex-col items-center justify-center gap-6 px-5" aria-busy="true">
      <div aria-hidden="true" className="relative h-16 w-6 overflow-hidden rounded-full border border-gold/30">
        <div className="barber-stripes absolute inset-0 animate-stripes" />
      </div>
      <p className="text-sm text-muted">Loading…</p>
    </main>
  );
}
