import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongodbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB_NAME || "pforpizza";
const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const globalForMongo = globalThis;
if (!globalForMongo._pfpMongoClient) {
  globalForMongo._pfpMongoClient = new MongoClient(mongodbUri);
}

const client = globalForMongo._pfpMongoClient;
const db = client.db(dbName);

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  baseURL,
  trustedOrigins: [
    baseURL,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
  ],
  secret: process.env.BETTER_AUTH_SECRET || "dev-only-secret-change-in-production-32chars",
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  account: {
    accountLinking: {
      enabled: true,
      disableImplicitLinking: false,
      trustedProviders: ["google"],
      allowDifferentEmails: false,
      // Email verification is intentionally omitted in this assignment, so existing
      // credential users have emailVerified=false. Risk: an attacker who pre-registers
      // an unverified local account with a victim's email would retain password access
      // if the victim later signs in with Google on that same email.
      requireLocalEmailVerified: false,
    },
  },
  socialProviders,
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "7d",
      },
    }),
  ],
});
