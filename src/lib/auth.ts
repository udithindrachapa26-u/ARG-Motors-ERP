export const PRESET_NAME = "Arunalu Ruwanara";
export const PRESET_PASSWORD = "Arunalu@123";
export const AUTH_COOKIE_NAME = "arg_auth_token";
export const TOKEN_MAX_AGE = 24 * 60 * 60; // 24 hours in seconds

export type AuthTokenPayload = {
  name: string;
  iat: number;
  exp: number;
};

export function createAuthToken(name: string): string {
  const payload: AuthTokenPayload = {
    name,
    iat: Date.now(),
    exp: Date.now() + TOKEN_MAX_AGE * 1000,
  };
  return btoa(JSON.stringify(payload));
}

export function verifyAuthToken(token?: string | null): AuthTokenPayload | null {
  if (!token) return null;
  try {
    const data: AuthTokenPayload = JSON.parse(atob(token));
    if (
      data &&
      typeof data.name === "string" &&
      data.name === PRESET_NAME &&
      typeof data.exp === "number" &&
      data.exp > Date.now()
    ) {
      return data;
    }
  } catch {
    return null;
  }
  return null;
}
