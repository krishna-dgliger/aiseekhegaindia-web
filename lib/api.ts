/**
 * On Netlify we use same-origin `/api` and `/auth` (proxied to Render).
 * Locally, talk to the Express API on :4000.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  // Explicit empty / "same" = same-origin (Netlify proxy)
  if (configured === '' || configured === '/' || configured === 'same-origin') {
    return '';
  }
  if (configured) {
    return configured.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('netlify.app') || host.endsWith('netlify.com')) {
      return '';
    }
  }

  return 'http://localhost:4000';
}

function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  pictureUrl: string | null;
};

export async function fetchCurrentUser(
  timeoutMs = 8_000,
): Promise<AuthUser | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(apiUrl('/api/me'), {
      credentials: 'include',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: AuthUser };
    return data.user ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function startGoogleLogin(): void {
  window.location.href = apiUrl('/auth/google');
}

export async function logout(): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    await fetch(apiUrl('/auth/logout'), {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}
