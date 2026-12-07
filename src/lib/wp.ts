import { siteConfig } from "#/config/site.ts";
import type { WordPressImage } from "#/types/wordpress.ts";

const wpOrigin = new URL(siteConfig.apiUrl).origin;

// Media URLs keep the host they were uploaded on; point them at the API host.
export function normalizeUrl(url: string | false): string | false {
  if (!url) return false;
  return url.replace(/^https?:\/\/[^/]+/, wpOrigin);
}

export function normalizeImage(
  image: WordPressImage | false | null | undefined,
): WordPressImage | null {
  // An ID instead of an array: the field's return format is wrong.
  if (!image || typeof image !== "object" || !image.url) return null;
  const sizes = Object.fromEntries(
    Object.entries(image.sizes ?? {}).map(([key, value]) => [
      key,
      typeof value === "string" ? (normalizeUrl(value) as string) : value,
    ]),
  );
  return { ...image, url: normalizeUrl(image.url) as string, sizes };
}

// A gallery field, or a single image field not yet turned into one.
export function normalizeImages(
  value: WordPressImage[] | WordPressImage | false | "" | null | undefined,
): WordPressImage[] {
  const list = Array.isArray(value) ? value : [value];
  return list.map((image) => normalizeImage(image || null)).filter((image) => image !== null);
}
