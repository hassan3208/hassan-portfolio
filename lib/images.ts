import { createHash } from "node:crypto";

export type NewImage = { path: string; base64: string };

const DATA_URL = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/;

/**
 * The admin page sends new photos inside the content as JPEG data URLs.
 * This swaps each one for a /uploads/ path and returns the files to store.
 */
export function extractImages(content: unknown): { content: unknown; images: NewImage[] } {
  const images = new Map<string, NewImage>();

  const swap = (value: unknown): unknown => {
    if (typeof value !== "string" || !value.startsWith("data:")) return value;
    const base64 = DATA_URL.exec(value)?.[1];
    const bytes = Buffer.from(base64 ?? "", "base64");
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!base64 || !isJpeg) throw new Error("That image could not be read. Try a JPG or PNG.");
    const name = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
    images.set(name, { path: `public/uploads/${name}.jpg`, base64 });
    return `/uploads/${name}.jpg`;
  };

  const data = structuredClone(content) as {
    profile?: { photo?: unknown };
    projects?: { image?: unknown }[];
  };
  if (data?.profile) data.profile.photo = swap(data.profile.photo);
  if (Array.isArray(data?.projects)) {
    for (const project of data.projects) if (project) project.image = swap(project.image);
  }
  return { content: data, images: [...images.values()] };
}
