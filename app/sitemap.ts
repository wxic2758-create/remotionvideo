import type { MetadataRoute } from "next";
import { absoluteSiteUrl, localePublicPath, normalizeRoutePath, siteConfig } from "../lib/site-config";

export const dynamic = "force-static";

function priorityFor(path: string): number {
  const normalized = normalizeRoutePath(path);
  if (normalized === "/") return 1;
  if (normalized === "/compare") return 0.9;
  if (normalized === "/guides") return 0.85;
  if (normalized.startsWith("/guides/")) return 0.8;
  return 0.7;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const primary: MetadataRoute.Sitemap = siteConfig.routes
    .filter((route) => route.index !== false)
    .map((route) => ({
      url: absoluteSiteUrl(route.path === "/" ? "/" : route.path),
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: route.path === "/" || route.path === "/compare/" || route.path === "/guides/" ? "weekly" : "monthly",
      priority: priorityFor(route.path),
    }));
  const locales: MetadataRoute.Sitemap = (siteConfig.locales ?? []).flatMap((locale) =>
    locale.routes
      .filter((route) => route.index !== false)
      .map((route) => ({
        url: absoluteSiteUrl(localePublicPath(locale.code, route.path)),
        ...(route.lastModified ? { lastModified: route.lastModified } : {}),
        changeFrequency: normalizeRoutePath(route.path) === "/" ? ("weekly" as const) : ("monthly" as const),
        priority: normalizeRoutePath(route.path) === "/" ? 0.8 : 0.6,
      })),
  );
  return [...primary, ...locales];
}
