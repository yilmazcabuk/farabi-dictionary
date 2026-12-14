import { isPublic, origin } from "../../../infrastructure/site.mjs";
import { sitemapParts } from "../../../infrastructure/server.mjs";
import { xmlMap } from "../../../application/seo.mjs";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return (isPublic ? sitemapParts() : [[]]).map((_, i) => ({
    file: i + 1 + ".xml",
  }));
}
export async function GET(request, { params }) {
  const { file } = await params;
  const paths = isPublic ? sitemapParts()[parseInt(file, 10) - 1] : [];
  if (!paths) return new Response(null, { status: 404 });
  return new Response(xmlMap(paths, origin), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
