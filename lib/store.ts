import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { NewImage } from "./images.ts";
import type { Portfolio } from "./schema.ts";

/**
 * Where /admin saves. There is no database: content/portfolio.json is the data.
 * - On your computer it writes the file directly.
 * - On Vercel files are read-only, so it commits to GitHub and Vercel redeploys.
 */

const FILE = "content/portfolio.json";

export class StoreError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

type Snapshot = { content: unknown; version: string };

const conflict = () =>
  new StoreError("The content changed since you opened this page. Reload to get the latest, then edit again.", 409);

export const savesToGitHub = () => Boolean(process.env.VERCEL);

export function readContent(): Promise<Snapshot> {
  return savesToGitHub() ? readGitHub() : readLocal();
}

export function writeContent(content: Portfolio, version: string, images: NewImage[]): Promise<string> {
  const json = `${JSON.stringify(content, null, 2)}\n`;
  return savesToGitHub() ? writeGitHub(json, version, images) : writeLocal(json, version, images);
}

/** Same hash git gives the file, so both stores use one kind of version. */
function gitHash(body: string) {
  return createHash("sha1").update(`blob ${Buffer.byteLength(body)}\0${body}`).digest("hex");
}

// --- Local file ---

const local = (file: string) => path.join(/* turbopackIgnore: true */ process.cwd(), file);

async function readLocal(): Promise<Snapshot> {
  const body = await readFile(local(FILE), "utf8");
  return { content: JSON.parse(body), version: gitHash(body) };
}

async function writeLocal(json: string, version: string, images: NewImage[]) {
  if ((await readLocal()).version !== version) throw conflict();
  await mkdir(local("public/uploads"), { recursive: true });
  for (const image of images) await writeFile(local(image.path), Buffer.from(image.base64, "base64"));
  await writeFile(local(`${FILE}.tmp`), json);
  await rename(local(`${FILE}.tmp`), local(FILE));
  return gitHash(json);
}

// --- GitHub ---

function repo() {
  const { VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: slug } = process.env;
  const name = process.env.GITHUB_REPO || (owner && slug ? `${owner}/${slug}` : "");
  if (!process.env.GITHUB_TOKEN || !name) {
    throw new StoreError("Saving is not set up. Add GITHUB_TOKEN in Vercel's environment variables, then redeploy.", 503);
  }
  return { name, branch: process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "main" };
}

async function github<T>(route: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(`https://api.github.com/repos/${repo().name}/${route}`, {
    method,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "User-Agent": "portfolio-admin",
    },
    body: body && JSON.stringify(body),
  });
  if (response.ok) return response.json() as Promise<T>;
  console.error(`GitHub ${method} ${route} failed: ${response.status}`);
  if (method === "PATCH" && response.status === 422) throw conflict();
  if ([401, 403, 404].includes(response.status)) {
    throw new StoreError("GitHub refused the request. Check that GITHUB_TOKEN is valid and can write to this repo.", 502);
  }
  throw new StoreError("GitHub did not respond as expected. Try again in a minute.", 502);
}

async function readGitHub(ref = repo().branch): Promise<Snapshot> {
  const file = await github<{ content: string; sha: string }>(`contents/${FILE}?ref=${encodeURIComponent(ref)}`);
  return { content: JSON.parse(Buffer.from(file.content, "base64").toString("utf8")), version: file.sha };
}

/** One commit holds the content and its new images, so Vercel deploys once. */
async function writeGitHub(json: string, version: string, images: NewImage[]) {
  const { branch } = repo();
  const head = await github<{ object: { sha: string } }>(`git/ref/heads/${branch}`);
  const parent = head.object.sha;
  if ((await readGitHub(parent)).version !== version) throw conflict();

  const base = await github<{ tree: { sha: string } }>(`git/commits/${parent}`);
  const files = await Promise.all(
    images.map(async (image) => {
      const blob = await github<{ sha: string }>("git/blobs", "POST", { content: image.base64, encoding: "base64" });
      return { path: image.path, mode: "100644", type: "blob", sha: blob.sha };
    }),
  );
  const tree = await github<{ sha: string }>("git/trees", "POST", {
    base_tree: base.tree.sha,
    tree: [...files, { path: FILE, mode: "100644", type: "blob", content: json }],
  });
  const commit = await github<{ sha: string }>("git/commits", "POST", {
    message: "Update portfolio content from admin",
    tree: tree.sha,
    parents: [parent],
  });
  await github(`git/refs/heads/${branch}`, "PATCH", { sha: commit.sha });
  return gitHash(json);
}
