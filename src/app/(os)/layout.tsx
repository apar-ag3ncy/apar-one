// The OS demo owns the whole viewport. We deliberately don't wrap children
// in any chrome here — the inner `OsRoot` provides its own menubar, dock,
// and windowing system.
export default function OsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
