export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[color:var(--background)]">
      {/* Warm radial gradient — same flavour as .os-root in the Apār One mock,
          tuned down so the auth page reads quiet. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(120% 70% at 80% -10%, color-mix(in oklab, var(--apar-red) 18%, transparent), transparent 55%), radial-gradient(80% 70% at 10% 110%, color-mix(in oklab, var(--apar-umber) 14%, transparent), transparent 60%)',
        }}
      />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
      <footer className="text-muted-foreground border-border border-t px-6 py-4 text-center text-xs">
        Apār LLP · Mumbai · DPDP Act 2023 aligned
      </footer>
    </div>
  );
}
