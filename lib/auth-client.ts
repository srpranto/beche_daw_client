import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

export type ClientSessionUser = NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"] & {
  role?: string;
  sellerStatus?: string | null;
  isBanned?: boolean;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  rejectedReason?: string;
  wishlist?: string[];
};

/** Fetch a short-lived JWT for the Express API (15m, JWKS-verified server-side). */
export async function getApiToken(): Promise<string | null> {
  // Right after sign-up the session cookie can lag by a tick; retry briefly so
  // the seller application POST doesn't get a 401 and leave a pending account
  // with no application row.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await authClient.token();
      const data = result.data as { token?: string } | null;
      if (data?.token) return data.token;
    } catch {
      // Try again while the session settles.
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return null;
}
