
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { db } from "@/lib/mongodb";
import { sendVerificationEmail } from "@/lib/email";
import {
  hashPassword,
  comparePassword,
} from "@/lib/password";

// Environment variables
const secret = process.env.BETTER_AUTH_SECRET;
const baseURL = process.env.BETTER_AUTH_URL;

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing in .env.local");
}

if (!baseURL) {
  throw new Error("BETTER_AUTH_URL is missing in .env.local");
}

export const auth = betterAuth({
  baseURL,
  secret,

  // Shared MongoDB database
  database: mongodbAdapter(db),

  // Email and password
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,

    password: {
      hash: hashPassword,

      verify: async ({ password, hash }) => {
        return comparePassword(password, hash);
      },
    },
  },

  // Email verification
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: false,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({
        to: user.email,
        name: user.name,
        url,
      });
    },
  },

  // Use the existing Backend users collection
  user: {
    modelName: "users",

    additionalFields: {
      role: {
        type: ["customer", "cateringManager", "admin"],
        required: false,
        defaultValue: "customer",
        input: false,
      },

      isApproved: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },

      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
});
