'use client';

import { useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  logout,
  startGoogleLogin,
  type AuthUser,
} from '@/lib/api';

type Status = 'loading' | 'signedOut' | 'signedIn';

async function loadUserWithRetry(retries: number): Promise<AuthUser | null> {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const user = await fetchCurrentUser();
    if (user) return user;
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  return null;
}

export function AuthButton() {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      const params = new URLSearchParams(window.location.search);
      const authFlag = params.get('auth');
      const justLoggedIn = authFlag === 'success';

      if (params.has('auth')) {
        params.delete('auth');
        const next = params.toString();
        const path = `${window.location.pathname}${next ? `?${next}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', path);
      }

      try {
        // After Google redirect, retry — Render may be cold-starting.
        const current = await loadUserWithRetry(justLoggedIn ? 4 : 0);
        if (cancelled) return;
        setUser(current);
        setStatus(current ? 'signedIn' : 'signedOut');
      } catch {
        if (cancelled) return;
        setUser(null);
        setStatus('signedOut');
      }
    }

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function onSignOut() {
    setBusy(true);
    try {
      await logout();
    } finally {
      setUser(null);
      setStatus('signedOut');
      setBusy(false);
    }
  }

  if (status === 'loading') {
    return (
      <span className="inline-flex h-8 items-center rounded-md border border-[var(--line)] px-3 text-xs text-[var(--muted)]">
        Checking…
      </span>
    );
  }

  if (status === 'signedIn' && user) {
    const label = user.name?.trim() || user.email;
    return (
      <div className="flex items-center gap-2">
        {user.pictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.pictureUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-7 w-7 rounded-full border border-[var(--line)] object-cover"
          />
        ) : null}
        <span
          className="hidden max-w-[10rem] truncate text-xs text-[var(--foreground)] sm:inline"
          title={user.email}
        >
          {label}
        </span>
        <button
          type="button"
          onClick={() => void onSignOut()}
          disabled={busy}
          className="rounded-md border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-[var(--foreground)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
        >
          {busy ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={startGoogleLogin}
      className="rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1.5 font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent)] hover:text-white"
    >
      Sign in
    </button>
  );
}
