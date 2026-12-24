import { z } from "zod";

/** Shape of content/portfolio.json. Shared by the site, the admin page and the API. */

const text = (max = 300) => z.string().trim().max(max);
const required = (max = 300) => text(max).min(1, "This field is required");
const url = text(500)
  .transform(tidyUrl)
  .refine((v) => v === "" || isWebLink(v), "This doesn't look like a web link. Try something like example.com");
const image = text(500).refine(
  (v) => v === "" || /^https:\/\//i.test(v) || /^\/[\w][\w./-]*$/.test(v),
  "Must be an uploaded image or an https:// link",
);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a colour");
/** One entry per line in the admin page; blank lines are dropped. */
const lines = (max = 600) =>
  z.array(z.string().max(max)).max(60).transform((list) => list.map((s) => s.trim()).filter(Boolean));

/** A list of small rows; rows left completely empty are dropped. */
const rows = <T extends z.ZodType>(row: T, max: number) =>
  z.preprocess(
    (list) => (Array.isArray(list) ? list.filter((r) => Object.values(r ?? {}).some((v) => String(v).trim())) : list),
    z.array(row).max(max),
  );

export const profileSchema = z.object({
  firstName: required(40),
  lastName: required(40),
  role: required(120),
  tagline: required(200),
  intro: required(800),
  heroLines: lines(80),
  about: lines(2000),
  marquee: lines(80),
  clients: lines(60),
  stats: rows(z.object({ value: required(20), label: required(60) }), 8),
  availability: text(100),
  location: text(100),
  email: z.string().trim().pipe(z.union([z.literal(""), z.email("Enter a valid email")])),
  photo: image,
  resumeUrl: url,
  socials: rows(z.object({ label: required(40), url: url.refine((v) => v !== "", "This field is required") }), 12),
});

export const projectSchema = z.object({
  slug: text(80),
  title: required(120),
  category: required(60),
  summary: required(300),
  description: lines(2000),
  highlights: lines(),
  tech: lines(60),
  client: text(100),
  role: text(100),
  year: text(20),
  color,
  image,
  liveUrl: url,
  repoUrl: url,
  featured: z.boolean(),
});

export const experienceSchema = z.object({
  role: required(120),
  company: required(120),
  location: text(100),
  start: required(30),
  end: text(30),
  summary: text(1000),
  highlights: lines(),
  tech: lines(60),
});

export const serviceSchema = z.object({
  title: required(100),
  summary: required(400),
  points: lines(200),
});

export const skillSchema = z.object({ group: required(60), items: lines(60) });

export const testimonialSchema = z.object({
  quote: required(800),
  name: required(80),
  title: text(120),
});

export const portfolioSchema = z
  .object({
    profile: profileSchema,
    projects: z.array(projectSchema).max(100),
    experience: z.array(experienceSchema).max(50),
    services: z.array(serviceSchema).max(30),
    skills: z.array(skillSchema).max(20),
    testimonials: z.array(testimonialSchema).max(50),
  })
  .transform((data) => ({ ...data, projects: withSlugs(data.projects) }));

export type Portfolio = z.output<typeof portfolioSchema>;
export type Profile = Portfolio["profile"];
export type Project = Portfolio["projects"][number];
export type Experience = Portfolio["experience"][number];
export type Service = Portfolio["services"][number];
export type Testimonial = Portfolio["testimonials"][number];

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/** Fills in missing slugs from the title and keeps every slug unique. */
function withSlugs<T extends { slug: string; title: string }>(projects: T[]): T[] {
  const used = new Set<string>();
  return projects.map((project) => {
    const base = slugify(project.slug) || slugify(project.title) || "project";
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return { ...project, slug };
  });
}

/** Accepts links the way people type them: "cat.com", "www.cat.com", "https//cat.com". */
export function tidyUrl(value: string) {
  const link = value.replace(/\s+/g, "");
  if (link === "") return "";
  const typed = /^h?t+ps?(?:[:;]+\/*|\/+)/i.exec(link);
  if (typed) return `${/s/i.test(typed[0]) ? "https" : "http"}://${link.slice(typed[0].length)}`;
  // Any other scheme (javascript:, data:, mailto:) is left as typed, and refused below.
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(link)) return link;
  return `https://${link.replace(/^\/+/, "")}`;
}

// Only http(s), so a saved link can never run script.
function isWebLink(value: string) {
  if (!/^https?:\/\//.test(value) || !URL.canParse(value)) return false;
  return /^[^.]+(\.[^.]+)+$/.test(new URL(value).hostname);
}

export type Issue = { path: (string | number)[]; message: string };

export function listIssues(error: z.ZodError): Issue[] {
  return error.issues.slice(0, 5).map(({ path, message }) => ({
    path: path.map((part) => (typeof part === "number" ? part : String(part))),
    message,
  }));
}
