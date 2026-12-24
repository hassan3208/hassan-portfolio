import type { Issue } from "@/lib/schema";

/** Describes the admin forms. To add a field: add it to lib/schema.ts, content/portfolio.json and here. */

export type Field = {
  key: string;
  label: string;
  type?: "text" | "area" | "lines" | "image" | "color" | "check" | "pairs";
  hint?: string;
  /** For "pairs": the two keys of each row. */
  pair?: [string, string];
};

export type ListSection = {
  key: "projects" | "experience" | "services" | "skills" | "testimonials";
  label: string;
  one: string;
  title: (item: Item) => string;
  empty: Item;
  fields: Field[];
};

export type Item = Record<string, unknown>;

export const profileFields: Field[] = [
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "role", label: "Job title" },
  { key: "email", label: "Email", hint: "Shown on the contact page" },
  { key: "tagline", label: "Tagline", type: "area", hint: "Under your name on the home page" },
  { key: "intro", label: "Intro", type: "area", hint: "The large text after the opening screen" },
  { key: "heroLines", label: "Opening lines", type: "lines", hint: "One per line. They appear while scrolling the opening screen" },
  { key: "about", label: "About me", type: "lines", hint: "One paragraph per line" },
  { key: "photo", label: "About photo", type: "image" },
  { key: "stats", label: "Numbers", type: "pairs", pair: ["value", "label"] },
  { key: "marquee", label: "Moving strip", type: "lines", hint: "One per line" },
  { key: "clients", label: "Clients", type: "lines", hint: "One per line" },
  { key: "availability", label: "Availability" },
  { key: "location", label: "Location" },
  { key: "resumeUrl", label: "Resume link" },
  { key: "socials", label: "Social links", type: "pairs", pair: ["label", "url"] },
];

export const listSections: ListSection[] = [
  {
    key: "projects",
    label: "Projects",
    one: "project",
    title: (p) => String(p.title || "New project"),
    empty: {
      slug: "", title: "", category: "", summary: "", description: [], highlights: [], tech: [], client: "", role: "",
      year: String(new Date().getFullYear()), color: "#d4141a", image: "", liveUrl: "", repoUrl: "", featured: true,
    },
    fields: [
      { key: "title", label: "Title" },
      { key: "category", label: "Category", hint: "Also used as a filter on the Work page" },
      { key: "summary", label: "Short summary", type: "area" },
      { key: "description", label: "Description", type: "lines", hint: "One paragraph per line" },
      { key: "highlights", label: "Highlights", type: "lines", hint: "One per line" },
      { key: "tech", label: "Built with", type: "lines", hint: "One per line" },
      { key: "image", label: "Image", type: "image", hint: "Without one, a cover is drawn from the colour and title" },
      { key: "color", label: "Cover colour", type: "color" },
      { key: "client", label: "Client" },
      { key: "role", label: "Your role" },
      { key: "year", label: "Year" },
      { key: "slug", label: "Page address", hint: "Leave empty to create it from the title" },
      { key: "liveUrl", label: "Live site link" },
      { key: "repoUrl", label: "Code link" },
      { key: "featured", label: "Show on the home page", type: "check" },
    ],
  },
  {
    key: "experience",
    label: "Experience",
    one: "experience",
    title: (e) => [e.role, e.company].filter(Boolean).join(", ") || "New experience",
    empty: { role: "", company: "", location: "", start: "", end: "", summary: "", highlights: [], tech: [] },
    fields: [
      { key: "role", label: "Job title" },
      { key: "company", label: "Company" },
      { key: "location", label: "Location" },
      { key: "start", label: "Start", hint: "For example: Jan 2024" },
      { key: "end", label: "End", hint: "Leave empty if you still work here" },
      { key: "summary", label: "Summary", type: "area" },
      { key: "highlights", label: "Highlights", type: "lines", hint: "One per line" },
      { key: "tech", label: "Tools used", type: "lines", hint: "One per line" },
    ],
  },
  {
    key: "services",
    label: "Services",
    one: "service",
    title: (s) => String(s.title || "New service"),
    empty: { title: "", summary: "", points: [] },
    fields: [
      { key: "title", label: "Title" },
      { key: "summary", label: "Summary", type: "area" },
      { key: "points", label: "What's included", type: "lines", hint: "One per line" },
    ],
  },
  {
    key: "skills",
    label: "Skills",
    one: "skill group",
    title: (s) => String(s.group || "New group"),
    empty: { group: "", items: [] },
    fields: [
      { key: "group", label: "Group name" },
      { key: "items", label: "Skills", type: "lines", hint: "One per line" },
    ],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    one: "testimonial",
    title: (t) => String(t.name || "New testimonial"),
    empty: { quote: "", name: "", title: "" },
    fields: [
      { key: "quote", label: "Quote", type: "area" },
      { key: "name", label: "Name" },
      { key: "title", label: "Job and company" },
    ],
  },
];

/** "Trava Product Website, Live site link: This doesn't look like a web link." */
export function describeIssue({ path, message }: Issue, content: Record<string, unknown>) {
  const [area, second, third] = path;
  if (area === "profile") {
    const field = profileFields.find((f) => f.key === second);
    const row = typeof third === "number" ? ` ${third + 1}` : "";
    return `Profile, ${field?.label ?? second}${row}: ${message}`;
  }
  const section = listSections.find((s) => s.key === area);
  if (!section || typeof second !== "number") return message;
  const item = (content[section.key] as Item[] | undefined)?.[second];
  const field = section.fields.find((f) => f.key === third);
  return `${item ? section.title(item) : section.label}, ${field?.label ?? third}: ${message}`;
}
