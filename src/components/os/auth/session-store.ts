'use client';

// Per-user settings + session-snapshot persistence.
//
// Settings (theme, dock size, dock spacing) live under `apar-os:settings:${uid}`.
// Session snapshots (open windows + z order) live under `apar-os:session:${uid}`.
// Both default sensibly if missing.

import { useCallback, useState } from 'react';
import type { WindowState } from '../types';

/* -------------------------------------------------------------------------- */
/* Settings                                                                   */
/* -------------------------------------------------------------------------- */

export type UserSettings = {
  theme: 'light' | 'dark';
  /** Pixel size of each dock item (32–80). */
  dockItemSize: number;
  /** Gap between dock items in pixels (6–32). */
  dockGap: number;
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  dockItemSize: 48,
  dockGap: 12, // looser default — the previous 6 was too tight
};

export const DOCK_SIZE_MIN = 32;
export const DOCK_SIZE_MAX = 80;
export const DOCK_GAP_MIN = 6;
export const DOCK_GAP_MAX = 32;

function settingsKey(userId: string) {
  return `apar-os:settings:${userId}`;
}

function readSettings(userId: string): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(settingsKey(userId));
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      dockItemSize: clamp(
        parsed.dockItemSize ?? DEFAULT_SETTINGS.dockItemSize,
        DOCK_SIZE_MIN,
        DOCK_SIZE_MAX,
      ),
      dockGap: clamp(parsed.dockGap ?? DEFAULT_SETTINGS.dockGap, DOCK_GAP_MIN, DOCK_GAP_MAX),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeSettings(userId: string, value: UserSettings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(settingsKey(userId), JSON.stringify(value));
  } catch {
    // ignore
  }
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

/**
 * Per-user settings hook. Stores theme, dock size, dock gap.
 *
 * Lazy init reads from localStorage on first render. Every patch writes back
 * synchronously, so a tab close or sign-out can't lose the setting.
 */
export function useUserSettings(userId: string) {
  const [settings, setSettingsState] = useState<UserSettings>(() => readSettings(userId));

  const setSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettingsState((prev) => {
        const next: UserSettings = {
          theme: patch.theme ?? prev.theme,
          dockItemSize: clamp(
            patch.dockItemSize ?? prev.dockItemSize,
            DOCK_SIZE_MIN,
            DOCK_SIZE_MAX,
          ),
          dockGap: clamp(patch.dockGap ?? prev.dockGap, DOCK_GAP_MIN, DOCK_GAP_MAX),
        };
        writeSettings(userId, next);
        return next;
      });
    },
    [userId],
  );

  return { settings, setSettings };
}

/* -------------------------------------------------------------------------- */
/* Session snapshot — windows[] + zTop                                        */
/* -------------------------------------------------------------------------- */

export type SessionSnapshot = {
  windows: WindowState[];
  zTop: number;
  /** Last save time — useful if we ever want stale-snapshot detection. */
  savedAt: string;
};

function snapshotKey(userId: string) {
  return `apar-os:session:${userId}`;
}

export function loadSession(userId: string): SessionSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(snapshotKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionSnapshot;
    // Drop the transient `opening` flag — windows shouldn't replay their
    // open-animation when restored from disk.
    parsed.windows = (parsed.windows ?? []).map((w) => ({ ...w, opening: false }));
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(userId: string, snap: { windows: WindowState[]; zTop: number }) {
  if (typeof window === 'undefined') return;
  try {
    const payload: SessionSnapshot = {
      windows: snap.windows,
      zTop: snap.zTop,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(snapshotKey(userId), JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function clearSession(userId: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(snapshotKey(userId));
  } catch {
    // ignore
  }
}
