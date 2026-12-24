import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { afterEach, beforeEach } from "node:test";
import { portfolioSchema } from "../lib/schema.ts";
import { readContent, StoreError, writeContent } from "../lib/store.ts";

/** Saving on Vercel, against a fake GitHub. No real request is made. */

const file = readFileSync(new URL("../content/portfolio.json", import.meta.url), "utf8");
const content = portfolioSchema.parse(JSON.parse(file));
const image = { path: "public/uploads/a.jpg", base64: "/9j/" };
const realFetch = globalThis.fetch;
let calls: { method: string; url: string; body: any; auth: string }[] = [];
let refStatus = 200;

beforeEach(() => {
  calls = [];
  refStatus = 200;
  Object.assign(process.env, {
    VERCEL: "1", GITHUB_TOKEN: "fake-token", VERCEL_GIT_REPO_OWNER: "me", VERCEL_GIT_REPO_SLUG: "site", VERCEL_GIT_COMMIT_REF: "main",
  });
  globalThis.fetch = (async (input: string, init: RequestInit) => {
    const method = init.method ?? "GET";
    calls.push({ method, url: input, body: init.body && JSON.parse(String(init.body)), auth: (init.headers as Record<string, string>).Authorization! });
    if (method === "PATCH") return Response.json({}, { status: refStatus });
    if (input.includes("/contents/")) return Response.json({ sha: "v1", content: Buffer.from(file).toString("base64") });
    if (input.includes("/git/ref/")) return Response.json({ object: { sha: "head" } });
    if (input.includes("/git/commits/")) return Response.json({ tree: { sha: "base" } });
    return Response.json({ sha: `new-${input.split("/").pop()}` });
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const key of ["VERCEL", "GITHUB_TOKEN", "VERCEL_GIT_REPO_OWNER", "VERCEL_GIT_REPO_SLUG", "VERCEL_GIT_COMMIT_REF"]) delete process.env[key];
});

test("one commit holds the content and the image, on top of the current head", async () => {
  await writeContent(content, "v1", [image]);
  const sent = (part: string) => calls.find((c) => c.method !== "GET" && c.url.endsWith(part))!.body;
  assert.ok(calls.every((c) => c.url.startsWith("https://api.github.com/repos/me/site/") && c.auth === "Bearer fake-token"));
  assert.deepEqual(sent("git/trees").tree.map((f: any) => f.path), ["public/uploads/a.jpg", "content/portfolio.json"]);
  assert.equal(sent("git/trees").base_tree, "base");
  assert.deepEqual(sent("git/commits").parents, ["head"]);
  assert.deepEqual(sent("git/refs/heads/main"), { sha: "new-commits" });
});

test("reads the live file", async () => {
  assert.deepEqual(await readContent(), { content: JSON.parse(file), version: "v1" });
});

test("a stale version is refused before anything is written", async () => {
  await assert.rejects(writeContent(content, "old", []), (e: StoreError) => e.status === 409);
  assert.ok(calls.every((c) => c.method === "GET"));
});

test("someone else pushing mid-save is a conflict, not an overwrite", async () => {
  refStatus = 422;
  await assert.rejects(writeContent(content, "v1", []), (e: StoreError) => e.status === 409);
});

test("a missing token explains what to do", async () => {
  delete process.env.GITHUB_TOKEN;
  await assert.rejects(readContent(), /GITHUB_TOKEN/);
});
