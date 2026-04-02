import { createTRPCClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";

// The deployed VidLinkVault website URL
export const WEBSITE_URL = "https://vidlinkvault-akivrwqn.manus.space";
export const API_URL = `${WEBSITE_URL}/api/trpc`;

// Session cookie storage key
export const SESSION_KEY = "vidlinkvault_session";

// Create a vanilla tRPC client (no React hooks - used for mutations outside components)
export function createApiClient(sessionCookie?: string) {
  return createTRPCClient<any>({
    links: [
      httpBatchLink({
        url: API_URL,
        transformer: superjson,
        headers() {
          if (sessionCookie) {
            return { Cookie: sessionCookie };
          }
          return {};
        },
      }),
    ],
  });
}
