import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createSession, passwordMatches, SESSION_SECONDS, sessionIsValid } from "../lib/auth.ts";
import { extractImages } from "../lib/images.ts";
import { portfolioSchema, slugify, tidyUrl } from "../lib/schema.ts";

const load = () => JSON.parse(readFileSync(new URL("../content/portfolio.json", import.meta.url), "utf8"));

test("the shipped content is valid and already normalized", () => {
  assert.deepEqual(portfolioSchema.parse(load()), load());
});

test("an empty password never signs in", () => {
  assert.equal(passwordMatches("", ""), false);
  assert.equal(passwordMatches("secret", "secret"), true);
  assert.equal(passwordMatches("Secret", "secret"), false);
});

test("sessions expire and cannot be forged", () => {
  const token = createSession("secret", 1000);
  assert.equal(sessionIsValid(token, "secret", 2000), true);
  assert.equal(sessionIsValid(token, "changed", 2000), false);
  assert.equal(sessionIsValid(token, "secret", 1001 + SESSION_SECONDS * 1000), false);
  assert.equal(sessionIsValid(`9${token}`, "secret", 2000), false);
  assert.equal(sessionIsValid("", "secret"), false);
  assert.equal(sessionIsValid(token, ""), false);
});

const withLink = (liveUrl: string) => {
  const data = load();
  data.projects[0].liveUrl = liveUrl;
  return portfolioSchema.safeParse(data);
};

test("links are understood the way people type them", () => {
  const cases = {
    "cat.com": "https://cat.com",
    " www.cat.com/a?b=1 ": "https://www.cat.com/a?b=1",
    "github.com/me/repo": "https://github.com/me/repo",
    "https//cat.com": "https://cat.com",
    "https:/cat.com": "https://cat.com",
    "https;//cat.com": "https://cat.com",
    "ttps://cat.com": "https://cat.com",
    "HTTPS://cat.com": "https://cat.com",
    "http://cat.com": "http://cat.com",
    "//cat.com": "https://cat.com",
    "cat.com:8080/x": "https://cat.com:8080/x",
    "httpbin.org": "https://httpbin.org",
    "": "",
  };
  for (const [typed, saved] of Object.entries(cases)) {
    assert.equal(withLink(typed).data?.projects[0]?.liveUrl, saved, typed);
    assert.equal(tidyUrl(saved), saved, `${saved} stays the same when saved again`);
  }
});

test("script links and plain words are still refused", () => {
  for (const bad of ["javascript:alert(1)", "java\nscript:alert(1)", "data:text/html,x", "mailto:a@b.com", "cat"]) {
    assert.equal(withLink(bad).success, false, bad);
  }
});

test("empty rows are dropped and email spaces are trimmed", () => {
  const data = load();
  const count = data.profile.socials.length;
  data.profile.socials.push({ label: "", url: " " });
  data.profile.email = " me@cat.com ";
  const { profile } = portfolioSchema.parse(data);
  assert.equal(profile.socials.length, count);
  assert.equal(profile.email, "me@cat.com");
});

test("slugs come from the title and stay unique", () => {
  const data = load();
  data.projects = [
    { ...data.projects[0], slug: "", title: "Robert's Café!" },
    { ...data.projects[0], slug: "", title: "Robert's Café!" },
    { ...data.projects[0], slug: "", title: "日本" },
  ];
  assert.deepEqual(portfolioSchema.parse(data).projects.map((p) => p.slug), ["roberts-cafe", "roberts-cafe-2", "project"]);
  assert.equal(slugify("  A / B  "), "a-b");
});

test("uploaded photos become files, anything else is refused", () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]).toString("base64");
  const data = load();
  data.projects[0].image = `data:image/jpeg;base64,${jpeg}`;
  const result = extractImages(data);
  assert.equal(result.images.length, 1);
  assert.match(result.images[0]!.path, /^public\/uploads\/[0-9a-f]{16}\.jpg$/);
  assert.equal(portfolioSchema.safeParse(result.content).success, true);
  data.projects[0].image = "data:image/svg+xml;base64,PHN2Zz4=";
  assert.throws(() => extractImages(data));
});
