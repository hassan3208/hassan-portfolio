import type { MetadataRoute } from "next";
import { portfolio } from "@/lib/content";
import { pages, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...pages.map((p) => p.href), ...portfolio.projects.map((p) => `/work/${p.slug}`)];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
