import { isPublic, origin } from "../../infrastructure/site.mjs";
import { sitemapParts } from "../../infrastructure/server.mjs";
import { xmlMap } from "../../application/seo.mjs";
export const dynamic = "force-static";
export function GET() {
  const paths = isPublic
    ? sitemapParts().map((_, i) => "/sitemaps/" + (i + 1) + ".xml")
    : [];
  return new Response(xmlMap(paths, origin, true), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
