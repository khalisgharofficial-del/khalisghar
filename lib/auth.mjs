// Admin session token: "<expiry ms>.<HMAC-SHA256 of expiry>", base64url.
// Web Crypto only, so it runs in proxy.js, route handlers and node tests.
export const COOKIE = "kg_admin";
export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const enc = new TextEncoder();

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

// Constant-time compare of two strings.
function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const usable = (secret) => typeof secret === "string" && secret.length >= 32;

export async function signToken(secret, expMs) {
  if (!usable(secret)) throw new Error("AUTH_SECRET must be at least 32 characters");
  const exp = String(Math.floor(expMs));
  return `${exp}.${await hmac(secret, exp)}`;
}

export async function verifyToken(secret, token, now = Date.now()) {
  if (!usable(secret) || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  if (Number(parts[0]) < now) return false;
  return same(parts[1], await hmac(secret, parts[0]));
}

// Compares hashes so timing does not leak the password length or prefix.
export async function checkPassword(given, expected) {
  if (typeof given !== "string" || typeof expected !== "string" || !given || !expected) return false;
  const h = async (s) => b64url(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return same(await h(given), await h(expected));
}
