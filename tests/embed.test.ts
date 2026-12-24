import assert from "node:assert/strict";
import test from "node:test";
import { allowsEmbedding } from "../lib/embed.ts";

const allows = (headers: Record<string, string>) => allowsEmbedding(new Headers(headers));

test("sites that refuse framing keep the normal cover", () => {
  assert.equal(allows({ "X-Frame-Options": "DENY" }), false);
  assert.equal(allows({ "X-Frame-Options": "SAMEORIGIN" }), false);
  assert.equal(allows({ "Content-Security-Policy": "default-src *; frame-ancestors 'self'" }), false);
  assert.equal(allows({ "Content-Security-Policy": "frame-ancestors 'none'" }), false);
  assert.equal(allows({ "Content-Security-Policy": "frame-ancestors https://other.com" }), false);
});

test("sites that allow framing get a live preview", () => {
  assert.equal(allows({}), true);
  assert.equal(allows({ "Content-Security-Policy": "default-src 'self'" }), true);
  assert.equal(allows({ "Content-Security-Policy": "frame-ancestors *", "X-Frame-Options": "DENY" }), true);
});
