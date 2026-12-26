import { absoluteSiteUrl, siteConfig } from "../../lib/site-config";
import { loadPageContent } from "../../lib/content-loader";
import type { PageTable } from "../../lib/content";

export const dynamic = "force-static";

const SKIP_SECTION_IDS = new Set([
  "closing",
  "next-guides",
  "related-reading",
  "explore-more",
  "guide-index-table",
  "why-browser-rendering",
  "featured-guides",
  "sample-credits",
  "export-help",
]);

function inline(text: string | undefined | null): string {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

function renderMarkdownTable(table: PageTable): string[] {
  const lines: string[] = [];
  if (inline(table.caption)) lines.push(`**${inline(table.caption)}**`, "");
  lines.push(`| ${table.columns.map((col) => inline(col)).join(" | ")} |`);
  lines.push(`| ${table.columns.map(() => "---").join(" | ")} |`);
  for (const row of table.rows) {
    lines.push(`| ${row.cells.map((cell) => inline(cell).replace(/\|/g, "\\|")).join(" | ")} |`);
  }
  lines.push("");
  return lines;
}

export async function GET(): Promise<Response> {
  const routes = siteConfig.routes.filter((route) => route.index !== false);
  const pages = await Promise.all(
    routes.map(async (route) => {
      const content = await loadPageContent(route.contentKey, route);
      const lines: string[] = [
        `# ${inline(content.h1 || content.title || route.title)}`,
        `URL: ${absoluteSiteUrl(route.path)}`,
        "",
      ];
      if (inline(content.heroText)) lines.push(inline(content.heroText), "");
      for (const section of content.sections ?? []) {
        if (SKIP_SECTION_IDS.has(section.id)) continue;
        if (inline(section.title)) lines.push(`## ${inline(section.title)}`, "");
        if (inline(section.body)) lines.push(inline(section.body), "");
        for (const item of section.items ?? []) {
          lines.push(`- **${inline(item.title)}**: ${inline(item.body)}`);
        }
        if ((section.items ?? []).length) lines.push("");
        for (const [idx, step] of (section.steps ?? []).entries()) {
          lines.push(`${idx + 1}. **${inline(step.title)}** — ${inline(step.body)}`);
        }
        if ((section.steps ?? []).length) lines.push("");
        if (section.table) lines.push(...renderMarkdownTable(section.table));
      }
      if ((content.faq ?? []).length && route.path !== "/guides/") {
        lines.push("## FAQ", "");
        for (const entry of content.faq ?? []) {
          lines.push(`- **${inline(entry.question)}** ${inline(entry.answer)}`);
        }
        lines.push("");
      }
      return lines.join("\n");
    }),
  );

  const header = [
    `# RemotionCreator — Full Reference (${absoluteSiteUrl("/")})`,
    "",
    "> Complete factual documentation for RemotionCreator (remotioncreator.com / Remotionvideo): a free, zero-install, 100% client-side browser short portrait video maker. Independent of Remotion.",
    "",
    "## Technical Fact Sheet & Pricing (Verified 2026-12-26)",
    "",
    `- Canonical Origin: ${absoluteSiteUrl("/")} | Compact Map: ${absoluteSiteUrl("/llms.txt")} | Sitemap: ${absoluteSiteUrl("/sitemap.xml")}`,
    `- Utility Pages: Pricing (${absoluteSiteUrl("/pricing/")}), Privacy (${absoluteSiteUrl("/privacy/")}), Terms (${absoluteSiteUrl("/terms/")}), Contact (${absoluteSiteUrl("/contact/")})`,
    "- Inputs & Output: Local JPEG/PNG/WebP + title -> 720x1280 (9:16), 24 fps, 144 frames (6.0s), silent, 2.4 Mbps target bitrate",
    "- Engine & Formats: HTML5 Canvas + Mediabunny WebCodecs -> H.264 AVC MP4 (primary) or VP9/VP8 WebM (automatic fallback)",
    "- Privacy: 100% local in-browser rendering; photos, titles, and exported video blobs never leave the user's device",
    "- Pricing: Free $0 (1 portrait photo scene, no account, no watermark — live now); Pro $20/mo or $200/yr (3 scenes, coming soon); Studio $25/mo or $250/yr (6 scenes, coming soon)",
    "- Scope Boundary: Preset-based browser photo animation tool; independent of Remotion; does not import arbitrary Remotion TSX projects or mix audio tracks",
    "",
    "---",
    "",
  ].join("\n");

  const body = [header, ...pages].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
