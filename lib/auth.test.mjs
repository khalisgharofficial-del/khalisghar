import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPassword, signToken, verifyToken } from "./auth.mjs";

const SECRET = "a".repeat(40);
const later = Date.now() + 60_000;

test("valid token verifies", async () => {
  assert.equal(await verifyToken(SECRET, await signToken(SECRET, later)), true);
});

test("altered expiry fails", async () => {
  const t = await signToken(SECRET, later);
  const [, sig] = t.split(".");
  assert.equal(await verifyToken(SECRET, `${later + 999999}.${sig}`), false);
});

test("other secret fails", async () => {
  assert.equal(await verifyToken("b".repeat(40), await signToken(SECRET, later)), false);
});

test("expired token fails", async () => {
  const t = await signToken(SECRET, later);
  assert.equal(await verifyToken(SECRET, t, later + 1), false);
});

test("garbage / missing secret fails", async () => {
  for (const t of [undefined, "", "abc", "1.2.3", "x.y"]) assert.equal(await verifyToken(SECRET, t), false);
  assert.equal(await verifyToken("", await signToken(SECRET, later)), false);
  assert.equal(await verifyToken("short", await signToken(SECRET, later)), false);
});

test("checkPassword", async () => {
  assert.equal(await checkPassword("pass-123", "pass-123"), true);
  assert.equal(await checkPassword("pass-124", "pass-123"), false);
  assert.equal(await checkPassword("", ""), false);
  assert.equal(await checkPassword(undefined, "x"), false);
});
