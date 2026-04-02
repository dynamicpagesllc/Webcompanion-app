import { WEBSITE_URL } from "./api";

// Generic tRPC query helper
async function trpcQuery<T>(
  procedure: string,
  input: Record<string, unknown> = {},
  sessionCookie: string
): Promise<T> {
  const inputStr = encodeURIComponent(JSON.stringify({ json: input }));
  const url = `${WEBSITE_URL}/api/trpc/${procedure}?batch=1&input={"0":${decodeURIComponent(inputStr)}}`;
  const res = await fetch(url, {
    headers: { Cookie: sessionCookie, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  const result = data?.[0]?.result?.data?.json;
  if (result === undefined) throw new Error("Empty response");
  return result as T;
}

// Generic tRPC mutation helper
async function trpcMutate<T>(
  procedure: string,
  input: Record<string, unknown> = {},
  sessionCookie: string
): Promise<T> {
  const res = await fetch(`${WEBSITE_URL}/api/trpc/${procedure}?batch=1`, {
    method: "POST",
    headers: {
      Cookie: sessionCookie,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ "0": { json: input } }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  const result = data?.[0]?.result?.data?.json;
  return result as T;
}

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
  subcategories?: Subcategory[];
}

export interface Subcategory {
  id: number;
  name: string;
  categoryId: number;
}

export interface VideoLink {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  platform: string | null;
  categoryId: number | null;
  subcategoryId: number | null;
  isFavorite: boolean;
  createdAt: Date;
}

export interface WatchLaterItem {
  id: number;
  linkId: number;
  sortOrder: number;
  link: VideoLink;
}

// ─── API calls ────────────────────────────────────────────────────────────────
export async function getCategories(session: string): Promise<Category[]> {
  return trpcQuery<Category[]>("categories.list", {}, session);
}

export async function getLinks(
  session: string,
  params: { categoryId?: number; subcategoryId?: number; search?: string; limit?: number; offset?: number }
): Promise<{ links: VideoLink[]; total: number }> {
  return trpcQuery<{ links: VideoLink[]; total: number }>("links.list", params, session);
}

export async function saveLink(
  session: string,
  input: { url: string; title?: string; categoryId?: number; subcategoryId?: number }
): Promise<{ id: number }> {
  return trpcMutate<{ id: number }>("links.save", input, session);
}

export async function deleteLink(session: string, id: number): Promise<void> {
  await trpcMutate("links.delete", { id }, session);
}

export async function toggleFavorite(session: string, id: number, isFavorite: boolean): Promise<void> {
  await trpcMutate("links.update", { id, isFavorite }, session);
}

export async function getWatchLater(session: string): Promise<WatchLaterItem[]> {
  return trpcQuery<WatchLaterItem[]>("watchLater.list", {}, session);
}

export async function addToWatchLater(session: string, linkId: number): Promise<void> {
  await trpcMutate("watchLater.add", { linkId }, session);
}

export async function removeFromWatchLater(session: string, linkId: number): Promise<void> {
  await trpcMutate("watchLater.remove", { linkId }, session);
}

export async function fetchMetadata(
  session: string,
  url: string
): Promise<{ title?: string; thumbnailUrl?: string; platform?: string }> {
  return trpcQuery("links.fetchMetadata", { url }, session);
}

export async function getShuffleLinks(
  session: string,
  params: { count?: number; categoryId?: number; platform?: string; favoritesOnly?: boolean }
): Promise<VideoLink[]> {
  return trpcQuery<VideoLink[]>("shuffle.draw", params, session);
}
