import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";
import { PASSWORD_RE } from "@/lib/validations";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bechedaw";
const secret = process.env.BETTER_AUTH_SECRET ?? "dev-only-secret-change-in-production-0000";
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

if (process.env.NODE_ENV === "production" && !process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is required in production");
}

// Cache the client on globalThis so serverless warm invocations reuse one pool.
// client.db() is synchronous — the driver connects lazily on first operation.
const globalForMongo = globalThis as typeof globalThis & { __bechedawAuthMongo?: MongoClient };
globalForMongo.__bechedawAuthMongo ??= new MongoClient(uri, { maxPoolSize: 10 });
const mongoClient = globalForMongo.__bechedawAuthMongo;
const mongoDb = mongoClient.db();

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

async function isBannedUser(userId: unknown): Promise<boolean> {
  if (typeof userId !== "string" || !/^[a-fA-F0-9]{24}$/.test(userId)) return false;
  const user = await mongoDb.collection("users").findOne({ _id: new ObjectId(userId) });
  return user?.isBanned === true;
}

export const auth = betterAuth({
  // shortcut: transactions disabled so a standalone local mongod works; Atlas (replica set) sets MONGODB_TRANSACTION unset = false — enable by passing transaction:true there if needed.
  database: mongodbAdapter(mongoDb, { client: mongoClient, transaction: false }),
  baseURL,
  secret,
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  // Server-side password policy (client Zod alone is bypassable via direct API calls).
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email" && ctx.path !== "/change-password") return;
      const password = (ctx.body as { password?: unknown } | undefined)?.password;
      if (typeof password === "string" && !PASSWORD_RE.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must be at least 6 characters with one uppercase and one lowercase letter",
          code: "WEAK_PASSWORD",
        });
      }
    }),
  },
  ...(googleEnabled
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          },
        },
      }
    : {}),
  trustedOrigins: [baseURL],
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: (user as { role?: string }).role ?? "user",
        }),
      },
    }),
  ],
  user: {
    modelName: "users",
    additionalFields: {
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      // Accepted at registration but coerced by the create hook to user|seller.
      role: { type: "string", required: false, defaultValue: "user" },
      sellerStatus: { type: "string", required: false, defaultValue: null, input: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      wishlist: { type: "string[]", required: false, defaultValue: [], input: false },
      rejectedReason: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requested = typeof user.role === "string" ? user.role : "user";
          const role = requested === "seller" ? "seller" : "user";
          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : null,
              isBanned: false,
              wishlist: [],
            },
          };
        },
      },
    },
    session: {
      create: {
        // Banned users cannot log in (also enforced on every Express API call).
        before: async (session) => !(await isBannedUser(session.userId)),
      },
    },
  },
});

export type SessionUser = typeof auth.$Infer.Session.user;
