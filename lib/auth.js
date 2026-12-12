import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongodbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB_NAME || "pizzahub";
const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const globalForMongo = globalThis;
if (!globalForMongo._pizzaHubMongoClient) {
  globalForMongo._pizzaHubMongoClient = new MongoClient(mongodbUri);
}

const client = globalForMongo._pizzaHubMongoClient;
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
  secret: process.env.BETTER_AUTH_SECRET || "dev-only-secret-change-in-production-32chars",
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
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
