export function getApiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!base) {
    return 'http://localhost:4000';
  }
  return base.replace(/\/$/, '');
}

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  pictureUrl: string | null;
};

export async function fetchCurrentUser(
  timeoutMs = 12_000,
): Promise<AuthUser | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${getApiBaseUrl()}/api/me`, {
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
  window.location.href = `${getApiBaseUrl()}/auth/google`;
}

export async function logout(): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    await fetch(`${getApiBaseUrl()}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}
