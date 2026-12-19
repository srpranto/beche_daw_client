import { cache } from "react";
import { headers } from "next/headers";
import { io } from "next/cache";
import { auth } from "@/lib/auth";

export type ServerUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  sellerStatus: string | null;
  isBanned: boolean;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  rejectedReason?: string;
  wishlist?: string[];
};

/** Real gate: reads the httpOnly session cookie server-side (refresh-safe). Cached per request so nested layouts share one lookup. */
export const getServerUser = cache(async (): Promise<ServerUser | null> => {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return null;
    const u = session.user as unknown as Record<string, unknown>;
    return {
      id: String(u.id),
      name: String(u.name ?? ""),
      email: String(u.email ?? ""),
      image: typeof u.image === "string" ? u.image : null,
      role: typeof u.role === "string" ? u.role : "user",
      sellerStatus: typeof u.sellerStatus === "string" ? u.sellerStatus : null,
      isBanned: u.isBanned === true,
      phone: typeof u.phone === "string" ? u.phone : undefined,
      address: typeof u.address === "string" ? u.address : undefined,
      businessName: typeof u.businessName === "string" ? u.businessName : undefined,
      businessDescription: typeof u.businessDescription === "string" ? u.businessDescription : undefined,
      rejectedReason: typeof u.rejectedReason === "string" ? u.rejectedReason : undefined,
      wishlist: Array.isArray(u.wishlist) ? (u.wishlist as string[]) : undefined,
    };
  } catch {
    return null;
  }
});

/** Call at the boundary of request-rendered, streaming server UI: marks the
 * following session read as per-request so Cache Components doesn't capture
 * BetterAuth's internal `new Date()` in the static shell. */
export async function getRequestUser(): Promise<ServerUser | null> {
  await io();
  return getServerUser();
}
