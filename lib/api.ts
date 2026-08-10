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

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch(`${getApiBaseUrl()}/api/me`, {
    credentials: 'include',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { user?: AuthUser };
  return data.user ?? null;
}

export function startGoogleLogin(): void {
  window.location.href = `${getApiBaseUrl()}/auth/google`;
}

export async function logout(): Promise<void> {
  await fetch(`${getApiBaseUrl()}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
}
