import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { handleOAuthUserInfo } from "better-auth/oauth2";
import { auth } from "../lib/auth.js";

function createTestAuth() {
  const data = { user: [], session: [], account: [], verification: [] };
  const testAuth = betterAuth({
    baseURL: "http://localhost:3000",
    secret: "test-secret-for-account-linking-32chars-minimum",
    database: memoryAdapter(data),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    account: auth.options.account,
    socialProviders: {
      google: {
        clientId: "test-google-client-id",
        clientSecret: "test-google-client-secret",
      },
    },
  });
  return { testAuth, data };
}

describe("Better Auth Google OAuth account linking configuration", () => {
  after(async () => {
    await globalThis._pfpMongoClient?.close();
  });
  it("configures secure automatic same-email account linking in lib/auth.js", () => {
    const linking = auth.options.account?.accountLinking;
    assert.ok(linking, "account.accountLinking should be configured");
    assert.equal(linking.enabled, true);
    assert.equal(linking.disableImplicitLinking, false);
    assert.deepEqual(linking.trustedProviders, ["google"]);
    assert.equal(linking.allowDifferentEmails, false);
    assert.equal(linking.requireLocalEmailVerified, false);
  });

  it("allows email/password signup and sign-in", async () => {
    const { testAuth, data } = createTestAuth();

    const signUpRes = await testAuth.api.signUpEmail({
      body: {
        name: "Existing User",
        email: "existing@pforpizza.test",
        password: "Password123!",
      },
    });
    assert.equal(signUpRes.user.email, "existing@pforpizza.test");
    assert.equal(data.user.length, 1);

    const signInRes = await testAuth.api.signInEmail({
      body: {
        email: "existing@pforpizza.test",
        password: "Password123!",
      },
    });
    assert.equal(signInRes.user.id, signUpRes.user.id);
  });

  it("links Google OAuth to an existing verified user without creating a duplicate", async () => {
    const { testAuth, data } = createTestAuth();

    const signUpRes = await testAuth.api.signUpEmail({
      body: {
        name: "Verified User",
        email: "verified@pforpizza.test",
        password: "Password123!",
      },
    });
    const existingUserId = signUpRes.user.id;
    // Simulate verified local user record
    data.user[0].emailVerified = true;

    const ctx = await testAuth.$context;
    const oauthRes = await handleOAuthUserInfo(
      { context: ctx, setCookie: () => {} },
      {
        userInfo: {
          id: "google-sub-123",
          name: "Verified User",
          email: "verified@pforpizza.test",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-123",
        },
      }
    );

    assert.equal(oauthRes.error, null);
    assert.equal(oauthRes.isRegister, false);
    assert.equal(oauthRes.data.user.id, existingUserId);
    assert.equal(data.user.length, 1, "must not create a duplicate user");

    const userAccounts = data.account.filter((a) => a.userId === existingUserId);
    assert.equal(userAccounts.length, 2);
    assert.ok(userAccounts.some((a) => a.providerId === "credential"));
    assert.ok(userAccounts.some((a) => a.providerId === "google"));
  });

  it("creates a new user on first-time Google OAuth signup", async () => {
    const { testAuth, data } = createTestAuth();
    const ctx = await testAuth.$context;

    const oauthRes = await handleOAuthUserInfo(
      { context: ctx, setCookie: () => {} },
      {
        userInfo: {
          id: "google-sub-999",
          name: "New Google User",
          email: "newgoogle@pforpizza.test",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-999",
        },
      }
    );

    assert.equal(oauthRes.error, null);
    assert.equal(oauthRes.isRegister, true);
    assert.equal(data.user.length, 1);
    assert.equal(data.user[0].email, "newgoogle@pforpizza.test");
    assert.equal(data.user[0].emailVerified, true);
    assert.equal(data.account[0].providerId, "google");
  });

  it("links Google OAuth to an existing credential user (emailVerified=false) without creating a duplicate", async () => {
    const { testAuth, data } = createTestAuth();

    const signUpRes = await testAuth.api.signUpEmail({
      body: {
        name: "Existing Credential User",
        email: "existing-cred@pforpizza.test",
        password: "Password123!",
      },
    });
    const existingUserId = signUpRes.user.id;
    assert.equal(data.user[0].emailVerified, false);

    const ctx = await testAuth.$context;
    const oauthRes = await handleOAuthUserInfo(
      { context: ctx, setCookie: () => {} },
      {
        userInfo: {
          id: "google-sub-789",
          name: "Existing Credential User",
          email: "existing-cred@pforpizza.test",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-789",
        },
      }
    );

    assert.equal(oauthRes.error, null);
    assert.equal(oauthRes.isRegister, false);
    assert.equal(oauthRes.data.user.id, existingUserId);
    assert.equal(data.user.length, 1, "must not create a duplicate user");

    const userAccounts = data.account.filter((a) => a.userId === existingUserId);
    assert.equal(userAccounts.length, 2);
    assert.ok(userAccounts.some((a) => a.providerId === "credential"));
    assert.ok(userAccounts.some((a) => a.providerId === "google"));
  });

  it("does not link a Google account with a different email to an existing user", async () => {
    const { testAuth, data } = createTestAuth();

    const signUpRes = await testAuth.api.signUpEmail({
      body: {
        name: "Primary User",
        email: "primary@pforpizza.test",
        password: "Password123!",
      },
    });

    const ctx = await testAuth.$context;
    const oauthRes = await handleOAuthUserInfo(
      { context: ctx, setCookie: () => {} },
      {
        userInfo: {
          id: "google-sub-other",
          name: "Other User",
          email: "other@pforpizza.test",
          emailVerified: true,
        },
        account: {
          providerId: "google",
          accountId: "google-sub-other",
        },
      }
    );

    assert.equal(oauthRes.error, null);
    assert.equal(oauthRes.isRegister, true);
    assert.notEqual(oauthRes.data.user.id, signUpRes.user.id);
    assert.equal(data.user.length, 2);
  });
});
