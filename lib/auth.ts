import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema";

// Log untuk debugging - hapus di production
console.log('Better Auth Server baseURL:', process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

// Initialize Better Auth with the database connection and admin plugin
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: schema,
  }),

  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  // Trusted origins for CORS and security
  trustedOrigins: [
    "http://localhost:3000",
    process.env.NEXT_PUBLIC_APP_URL || "",
    "https://*.vercel.run",
  ].filter(Boolean),

  // Email and password authentication (no email verification required)
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  // Social providers
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      enabled: true,
      redirectUri: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/callback/google`,
    },
  },

  // Admin plugin for role-based access control
  plugins: [admin()],
});

export type Auth = typeof auth;
