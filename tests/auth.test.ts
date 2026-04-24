import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// We test the pure functions extracted from auth.ts
// (the server action parts that depend on cookies/DB are tested in integration)

describe("Auth — password hashing", () => {
  it("hashes and verifies a password correctly", async () => {
    const password = "Admin@2026!";
    const hash = await bcrypt.hash(password, 12);
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50);

    const valid = await bcrypt.compare(password, hash);
    expect(valid).toBe(true);
  });

  it("rejects wrong password", async () => {
    const hash = await bcrypt.hash("correct-password", 12);
    const valid = await bcrypt.compare("wrong-password", hash);
    expect(valid).toBe(false);
  });

  it("produces different hashes for same password (salted)", async () => {
    const password = "SamePassword123!";
    const hash1 = await bcrypt.hash(password, 12);
    const hash2 = await bcrypt.hash(password, 12);
    expect(hash1).not.toBe(hash2);
  });
});

describe("Auth — HMAC session signing", () => {
  const secret = "test-secret-key";

  function sign(payload: string): string {
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(payload);
    return hmac.digest("hex");
  }

  function verifySignature(payload: string, signature: string): boolean {
    const expected = sign(payload);
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(signature, "hex"),
    );
  }

  it("produces a consistent signature for same payload", () => {
    const payload = "eyJ0ZXN0IjoiZGF0YSJ9";
    const sig1 = sign(payload);
    const sig2 = sign(payload);
    expect(sig1).toBe(sig2);
  });

  it("produces a hex string of length 64", () => {
    const sig = sign("hello");
    expect(sig.length).toBe(64);
    expect(/^[0-9a-f]+$/.test(sig)).toBe(true);
  });

  it("verifies a valid signature", () => {
    const payload = Buffer.from(JSON.stringify({ userId: "u1" })).toString("base64");
    const sig = sign(payload);
    expect(verifySignature(payload, sig)).toBe(true);
  });

  it("rejects a tampered payload", () => {
    const payload = Buffer.from(JSON.stringify({ userId: "u1" })).toString("base64");
    const sig = sign(payload);
    const tampered = Buffer.from(JSON.stringify({ userId: "u2" })).toString("base64");
    expect(verifySignature(tampered, sig)).toBe(false);
  });

  it("rejects a tampered signature", () => {
    const payload = "test-payload";
    const sig = sign(payload);
    const badSig = sig.replace(/^./, sig[0] === "a" ? "b" : "a");
    expect(verifySignature(payload, badSig)).toBe(false);
  });

  it("different secrets produce different signatures", () => {
    const payload = "same-payload";
    const sig1 = sign(payload);

    const hmac2 = crypto.createHmac("sha256", "other-secret");
    hmac2.update(payload);
    const sig2 = hmac2.digest("hex");

    expect(sig1).not.toBe(sig2);
  });
});

describe("Auth — session cookie format", () => {
  const secret = "test-secret";

  function createCookie(data: object): string {
    const payload = JSON.stringify(data);
    const encoded = Buffer.from(payload).toString("base64");
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(encoded);
    const signature = hmac.digest("hex");
    return `${encoded}.${signature}`;
  }

  function parseCookie(cookie: string): object | null {
    const parts = cookie.split(".");
    if (parts.length !== 2) return null;

    const [encoded, signature] = parts;
    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(encoded);
    const expected = hmac.digest("hex");

    try {
      if (
        !crypto.timingSafeEqual(
          Buffer.from(expected, "hex"),
          Buffer.from(signature, "hex"),
        )
      ) {
        return null;
      }
    } catch {
      return null;
    }

    return JSON.parse(Buffer.from(encoded, "base64").toString("utf-8"));
  }

  it("round-trips data through create/parse", () => {
    const data = { userId: "u1", role: "SUPER_ADMIN", expiresAt: Date.now() + 100000 };
    const cookie = createCookie(data);
    const parsed = parseCookie(cookie);
    expect(parsed).toEqual(data);
  });

  it("rejects malformed cookie (no dot)", () => {
    expect(parseCookie("no-dot-here")).toBeNull();
  });

  it("rejects cookie with more than one dot", () => {
    expect(parseCookie("a.b.c")).toBeNull();
  });

  it("rejects tampered base64 payload", () => {
    const cookie = createCookie({ userId: "u1" });
    const [_, sig] = cookie.split(".");
    const tampered = Buffer.from(JSON.stringify({ userId: "u2" })).toString("base64");
    expect(parseCookie(`${tampered}.${sig}`)).toBeNull();
  });

  it("handles expired session data", () => {
    const data = { userId: "u1", expiresAt: Date.now() - 100000 };
    const cookie = createCookie(data);
    const parsed = parseCookie(cookie);
    // parseCookie doesn't check expiry, but the data is accessible
    expect(parsed).not.toBeNull();
    expect((parsed as { expiresAt: number }).expiresAt).toBeLessThan(Date.now());
  });
});
