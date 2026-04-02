import * as SecureStore from "expo-secure-store";
import { WEBSITE_URL, SESSION_KEY } from "./api";

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

// Store session cookie securely
export async function saveSession(cookie: string): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, cookie);
}

// Retrieve stored session cookie
export async function getSession(): Promise<string | null> {
  return SecureStore.getItemAsync(SESSION_KEY);
}

// Clear session (logout)
export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

// Build the OAuth login URL for the VidLinkVault website
export function getLoginUrl(): string {
  // The app uses the website's OAuth flow via WebBrowser
  // After login, the website sets a cookie and we capture it via the redirect
  const redirectUri = `${WEBSITE_URL}/api/oauth/callback`;
  const state = btoa(redirectUri);
  const oauthPortalUrl = "https://auth.manus.im";
  const appId = "AkivrWqN9QitbAw8oerzDY"; // VITE_APP_ID from the website

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");
  return url.toString();
}

// Fetch current user using stored session
export async function fetchCurrentUser(sessionCookie: string): Promise<User | null> {
  try {
    const response = await fetch(`${WEBSITE_URL}/api/trpc/auth.me?batch=1&input=%7B%7D`, {
      headers: {
        Cookie: sessionCookie,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) return null;
    const data = await response.json();
    const user = data?.[0]?.result?.data?.json;
    return user || null;
  } catch {
    return null;
  }
}
