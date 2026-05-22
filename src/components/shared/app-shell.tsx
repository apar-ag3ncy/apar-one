import Link from 'next/link';
import { Breadcrumbs } from './breadcrumbs';
import { MobileSidebar } from './mobile-sidebar';
import { SidebarNav } from './sidebar-nav';
import { UserMenu, type CurrentUser } from './user-menu';

// TODO(backend): replace with getCurrentUser() from @/lib/auth once Backend ships it.
const STUB_USER: CurrentUser = {
  fullName: 'Sample User',
  email: 'sample.user@apar.example',
  role: 'admin',
};

/**
 * The Apār wordmark. Khand, uppercase, vermillion red — exactly as the brand
 * appears in the menu bar of the Apār One mock.
 */
function BrandMark() {
  return (
    <Link
      href="/"
      className="group focus-visible:ring-ring focus-visible:ring-offset-background flex items-baseline gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <span
        aria-hidden
        className="font-display text-primary text-2xl leading-none font-bold uppercase tracking-[0.04em]"
      >
        Apār
      </span>
      <span className="border-border/80 text-muted-foreground hidden border-l pl-3 text-[10px] font-semibold tracking-[0.12em] uppercase md:inline">
        Operations
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background flex min-h-screen w-full">
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r md:flex">
        <div className="border-sidebar-border flex h-16 items-center border-b px-4">
          <BrandMark />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarNav />
        </div>
        <div className="border-sidebar-border border-t px-4 py-3">
          <div className="text-sidebar-foreground text-xs font-medium">Apār LLP</div>
          <div className="text-muted-foreground text-[11px]">Mumbai · DPDP-aligned</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/85 supports-[backdrop-filter]:bg-background/70 border-border/70 sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur md:px-6">
          <MobileSidebar />
          <Breadcrumbs className="min-w-0 flex-1" />
          <UserMenu user={STUB_USER} />
        </header>
        <main className="bg-background flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
