'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { AdminConsole } from './auth/admin-console';
import { LockScreen } from './auth/lock-screen';
import { useAuth } from './auth/store';
import { can } from './auth/types';
import {
  loadSession,
  saveSession,
  useUserSettings,
  type UserSettings,
} from './auth/session-store';
import { useVendorStore } from './auth/vendor-store';
import { CommandPalette } from './command-palette';
import { APPS, REPORTS } from './data';
import { Dock } from './dock';
import { Icon } from './icons';
import { MenuBar } from './menubar';
import { Window } from './window';
import {
  ClientDetail,
  ClientsApp,
  EmployeesApp,
  InboxApp,
  LedgerApp,
  ProjectsApp,
  ReportDetail,
  ReportsApp,
  SettingsApp,
  VendorDetail,
  VendorsApp,
} from './apps';
import type {
  AppDef,
  AppId,
  Client,
  CmdAction,
  DockBounds,
  DetailKind,
  Report,
  Vendor,
  WindowState,
} from './types';

let WIN_SEQ = 0;
function newId() {
  WIN_SEQ += 1;
  return `w${WIN_SEQ}-${Date.now().toString(36).slice(-4)}`;
}

type OpenOpts = {
  alwaysNew?: boolean;
  title?: string;
  width?: number;
  height?: number;
  detailKind?: DetailKind;
  detailData?: Client | Report | Vendor | null;
};

export function OsRoot() {
  const { currentUser, signOut } = useAuth();

  // Mobile detection works the same whether signed in or not.
  const mobile = useSyncExternalStore(
    (cb) => {
      window.addEventListener('resize', cb);
      return () => window.removeEventListener('resize', cb);
    },
    () => window.innerWidth < 900,
    () => false,
  );

  // Hide page scroll while the OS is mounted (covers lock screen + desktop).
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  if (mobile) {
    return (
      <div className="os-root">
        <div className="mobile-fallback">
          <div className="inner">
            <h1>अपār</h1>
            <p>
              Apār One is a desktop workspace. Please open this on a screen at least 1024px wide
              for the full experience.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Gate the desktop behind sign-in.
  if (!currentUser) {
    return (
      <div className="os-root">
        <LockScreen />
      </div>
    );
  }

  // Key Desktop on the user id so signing out + back in (or as a different
  // user) cleanly remounts and re-runs lazy init from the right snapshot.
  return <Desktop key={currentUser.id} signOut={signOut} />;
}

/* -------------------------------------------------------------------------- */
/* Desktop — only mounted once a user is signed in.                           */
/* -------------------------------------------------------------------------- */

function Desktop({ signOut }: { signOut: () => void }) {
  const { currentUser } = useAuth();
  const user = currentUser!;

  // Per-user settings (theme, dock size, dock gap).
  const { settings, setSettings } = useUserSettings(user.id);
  // Per-user vendor data (vendors + invoices + documents).
  const vendorStore = useVendorStore(user.id);
  const { theme, dockItemSize, dockGap } = settings;
  const setTheme = useCallback(
    (next: UserSettings['theme'] | ((t: UserSettings['theme']) => UserSettings['theme'])) => {
      setSettings({ theme: typeof next === 'function' ? next(theme) : next });
    },
    [setSettings, theme],
  );

  // Restore the user's previous session (open windows + zTop) on mount.
  const initialSession = useMemo(() => loadSession(user.id), [user.id]);
  const [windows, setWindows] = useState<WindowState[]>(initialSession?.windows ?? []);
  const [zTop, setZTop] = useState<number>(initialSession?.zTop ?? 100);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [dockBounds, setDockBounds] = useState<DockBounds>({});
  const [showHint, setShowHint] = useState(() => (initialSession?.windows.length ?? 0) === 0);

  // Persist session on every windows/zTop change. localStorage.setItem in an
  // effect doesn't trigger React's setState-in-effect lint rule.
  useEffect(() => {
    saveSession(user.id, { windows, zTop });
  }, [user.id, windows, zTop]);

  useEffect(() => {
    if (!showHint) return;
    const t = setTimeout(() => setShowHint(false), 7500);
    return () => clearTimeout(t);
  }, [showHint]);

  // Cmd+K toggles the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdkOpen((v) => !v);
      }
      if (e.key === 'Escape') setCmdkOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Apps this user is allowed to see.
  const visibleApps = useMemo<readonly AppDef[]>(
    () => APPS.filter((a) => can(user, a.id, 'view')),
    [user],
  );

  const focusWindow = useCallback((id: string) => {
    setZTop((z) => {
      const nz = z + 1;
      setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, z: nz, isMinimized: false } : w)));
      return nz;
    });
  }, []);

  const openApp = useCallback(
    (appId: AppId, opts: OpenOpts = {}) => {
      if (!can(user, appId, 'view')) return;
      const app = APPS.find((a) => a.id === appId);
      if (!app) return;
      if (!opts.alwaysNew) {
        const existing = windows.find((w) => w.app === appId && !w.detailKind);
        if (existing) {
          focusWindow(existing.id);
          return;
        }
      }

      const w = opts.width ?? app.size.w;
      const h = opts.height ?? app.size.h;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const offsetCount = windows.length;
      const x = Math.max(60, Math.min(vw - w - 60, 120 + (offsetCount % 5) * 30));
      const y = Math.max(60, 70 + (offsetCount % 5) * 24);

      const id = newId();
      const nz = zTop + 1;
      setZTop(nz);
      setWindows((ws) => [
        ...ws,
        {
          id,
          app: appId,
          title: opts.title ?? app.name,
          x,
          y,
          w,
          h,
          z: nz,
          isMinimized: false,
          isMaximized: false,
          opening: true,
          detailKind: opts.detailKind ?? null,
          detailData: opts.detailData ?? null,
        },
      ]);
      setTimeout(() => {
        setWindows((ws) => ws.map((win) => (win.id === id ? { ...win, opening: false } : win)));
      }, 320);
    },
    [windows, zTop, focusWindow, user],
  );

  const closeWindow = (id: string) => setWindows((ws) => ws.filter((w) => w.id !== id));
  const closeAllWindows = useCallback(() => setWindows([]), []);
  const minimizeWindow = (id: string) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));
  const maximizeWindow = (id: string) =>
    setWindows((ws) =>
      ws.map((w) => {
        if (w.id !== id) return w;
        if (w.isMaximized) {
          return {
            ...w,
            isMaximized: false,
            x: w.preX ?? w.x,
            y: w.preY ?? w.y,
            w: w.preW ?? w.w,
            h: w.preH ?? w.h,
          };
        }
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
        const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
        return {
          ...w,
          isMaximized: true,
          preX: w.x,
          preY: w.y,
          preW: w.w,
          preH: w.h,
          x: 8,
          y: 36,
          w: vw - 16,
          h: vh - 36 - 96,
        };
      }),
    );
  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);
  const resizeWindow = useCallback((id: string, w: number, h: number) => {
    setWindows((ws) => ws.map((win) => (win.id === id ? { ...win, w, h } : win)));
  }, []);

  const openClientDetail = useCallback(
    (client: Client) => {
      openApp('clients', {
        alwaysNew: true,
        title: `${client.name} — Client`,
        detailKind: 'client',
        detailData: client,
        width: 760,
        height: 560,
      });
    },
    [openApp],
  );

  const openReportDetail = useCallback(
    (report: Report) => {
      openApp('reports', {
        alwaysNew: true,
        title: `${report.label} — Report`,
        detailKind: 'report',
        detailData: report,
        width: 820,
        height: 580,
      });
    },
    [openApp],
  );

  const openVendorDetail = useCallback(
    (vendor: Vendor) => {
      openApp('vendors', {
        alwaysNew: true,
        title: `${vendor.name} — Vendor`,
        detailKind: 'vendor',
        detailData: vendor,
        width: 820,
        height: 580,
      });
    },
    [openApp],
  );

  const visibleWindows = windows.filter((w) => !w.isMinimized);
  const activeWindow = visibleWindows.reduce<WindowState | null>(
    (m, w) => (m && m.z > w.z ? m : w),
    null,
  );
  const activeApp: AppDef | null = activeWindow
    ? (APPS.find((a) => a.id === activeWindow.app) ?? null)
    : null;

  // Command palette actions.
  const actions = useMemo<readonly CmdAction[]>(() => {
    const list: CmdAction[] = visibleApps.map((a) => ({
      icon: a.icon,
      label: `Open ${a.name}`,
      hint: 'App',
      run: () => openApp(a.id),
    }));
    list.push({
      icon: 'palette',
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      hint: 'Theme',
      run: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    });
    if (can(user, 'clients', 'edit')) {
      list.push({ icon: 'plus', label: 'New Client', hint: 'Action', run: () => openApp('clients') });
    }
    if (can(user, 'vendors', 'edit')) {
      list.push({ icon: 'plus', label: 'New Vendor', hint: 'Action', run: () => openApp('vendors') });
    }
    if (can(user, 'projects', 'edit')) {
      list.push({ icon: 'plus', label: 'New Project', hint: 'Action', run: () => openApp('projects') });
    }
    if (can(user, 'inbox', 'view')) {
      list.push({ icon: 'filetext', label: 'Review Inbox', hint: 'Action', run: () => openApp('inbox') });
    }
    if (can(user, 'ledger', 'view')) {
      list.push({ icon: 'book', label: 'Jump to Ledger', hint: 'Finance', run: () => openApp('ledger') });
    }
    if (can(user, 'reports', 'view')) {
      list.push({
        icon: 'chart',
        label: "Today's Cash Flow",
        hint: 'Report',
        run: () => {
          const cf = REPORTS.find((r) => r.id === 'r3');
          if (cf) openReportDetail(cf);
        },
      });
    }
    if (windows.length > 0) {
      list.push({
        icon: 'close',
        label: 'Close all apps',
        hint: 'Window',
        run: closeAllWindows,
      });
    }
    list.push({
      icon: 'user',
      label: `Sign out (${user.fullName})`,
      hint: 'Session',
      run: () => signOut(),
    });
    return list;
  }, [visibleApps, theme, user, openApp, openReportDetail, signOut, setTheme, windows.length, closeAllWindows]);

  return (
    <div className="os-root" data-theme={theme}>
      <MenuBar
        activeApp={activeApp}
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onAction={(kind, id) => {
          if (kind === 'open' && id) openApp(id);
        }}
        user={user}
        onSignOut={signOut}
        onCloseAll={closeAllWindows}
        hasOpenWindows={windows.length > 0}
      />

      {/* Desktop icons — only when no windows are open. Filtered by view perm. */}
      {windows.length === 0 && visibleApps.length > 0 && (
        <div className="desktop-icons">
          {visibleApps.slice(0, 6).map((a) => (
            <div
              key={a.id}
              className={`desktop-icon ${a.id === 'admin' ? 'brand' : ''}`}
              onDoubleClick={() => openApp(a.id)}
              onClick={(e) => {
                const el = e.currentTarget;
                el.classList.add('selected');
                setTimeout(() => el.classList.remove('selected'), 1500);
              }}
            >
              <div className="glyph">
                <Icon name={a.icon} size={28} stroke={1.8} />
              </div>
              <div>{a.name}</div>
            </div>
          ))}
        </div>
      )}

      {/* Windows */}
      {windows.map((w) => {
        if (w.isMinimized) return null;
        const renderBody = () => {
          if (w.detailKind === 'client' && w.detailData) {
            return (
              <div className="main">
                <ClientDetail
                  client={w.detailData as Client}
                  canEdit={can(user, 'clients', 'edit')}
                  canDelete={can(user, 'clients', 'delete')}
                  onCloseWindow={() => closeWindow(w.id)}
                />
              </div>
            );
          }
          if (w.detailKind === 'report' && w.detailData) {
            return (
              <div className="main">
                <ReportDetail report={w.detailData as Report} />
              </div>
            );
          }
          if (w.detailKind === 'vendor' && w.detailData) {
            return (
              <div className="main">
                <VendorDetail
                  vendor={w.detailData as Vendor}
                  store={vendorStore}
                  canEdit={can(user, 'vendors', 'edit')}
                  canDelete={can(user, 'vendors', 'delete')}
                  onCloseWindow={() => closeWindow(w.id)}
                />
              </div>
            );
          }
          switch (w.app) {
            case 'clients':
              return (
                <div className="main">
                  <ClientsApp
                    openClient={openClientDetail}
                    canEdit={can(user, 'clients', 'edit')}
                    canDelete={can(user, 'clients', 'delete')}
                  />
                </div>
              );
            case 'vendors':
              return (
                <div className="main">
                  <VendorsApp
                    store={vendorStore}
                    openVendor={openVendorDetail}
                    canEdit={can(user, 'vendors', 'edit')}
                    canDelete={can(user, 'vendors', 'delete')}
                  />
                </div>
              );
            case 'projects':
              return (
                <div className="main">
                  <ProjectsApp
                    canEdit={can(user, 'projects', 'edit')}
                    canDelete={can(user, 'projects', 'delete')}
                  />
                </div>
              );
            case 'employees':
              return (
                <div className="main">
                  <EmployeesApp
                    canEdit={can(user, 'employees', 'edit')}
                    canDelete={can(user, 'employees', 'delete')}
                  />
                </div>
              );
            case 'inbox':
              return (
                <div className="main">
                  <InboxApp
                    canEdit={can(user, 'inbox', 'edit')}
                    canDelete={can(user, 'inbox', 'delete')}
                  />
                </div>
              );
            case 'ledger':
              return (
                <div className="main">
                  <LedgerApp />
                </div>
              );
            case 'reports':
              return (
                <div className="main">
                  <ReportsApp openReportDetail={openReportDetail} />
                </div>
              );
            case 'settings':
              return (
                <SettingsApp
                  settings={settings}
                  onSettingsChange={setSettings}
                />
              );
            case 'admin':
              return <AdminConsole />;
            default:
              return (
                <div className="main">
                  <div style={{ padding: 24 }}>Empty</div>
                </div>
              );
          }
        };
        return (
          <Window
            key={w.id}
            win={w}
            isActive={activeWindow?.id === w.id}
            onFocus={() => focusWindow(w.id)}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onMaximize={maximizeWindow}
            onMove={moveWindow}
            onResize={resizeWindow}
            dockBounds={dockBounds}
          >
            {renderBody()}
          </Window>
        );
      })}

      {/* Welcome hint — shows only on first paint after a clean sign-in. */}
      {showHint && windows.length === 0 && (
        <div className="welcome-hint">
          <div className="big">Welcome to अपār ONE</div>
          <div>
            {visibleApps.length === 0 ? (
              <>You don&apos;t have access to any apps yet — ask the operator for permission.</>
            ) : (
              <>
                Double-click any desktop icon to launch an app,
                <br />
                or press <kbd>⌘</kbd> <kbd>K</kbd> to open the command palette.
              </>
            )}
          </div>
        </div>
      )}

      {/* Dock — sizing + spacing come from per-user settings. */}
      <Dock
        apps={visibleApps}
        openWindows={windows}
        itemSize={dockItemSize}
        itemGap={dockGap}
        onOpen={(id) => {
          if (id === 'trash') return;
          const min = windows.find((w) => w.app === id && w.isMinimized);
          if (min) {
            setWindows((ws) =>
              ws.map((w) => (w.id === min.id ? { ...w, isMinimized: false } : w)),
            );
            focusWindow(min.id);
            return;
          }
          openApp(id);
        }}
        onContext={(kind, app) => {
          if (kind === 'quit') setWindows((ws) => ws.filter((w) => w.app !== app.id));
          if (kind === 'all') {
            const items = windows.filter((w) => w.app === app.id);
            items.forEach((w, i) => moveWindow(w.id, 100 + i * 40, 80 + i * 30));
            items.forEach((w) => focusWindow(w.id));
          }
        }}
        registerBounds={setDockBounds}
      />

      {cmdkOpen && (
        <CommandPalette onClose={() => setCmdkOpen(false)} actions={actions} />
      )}
    </div>
  );
}
