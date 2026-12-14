import { isPublic, origin } from "../infrastructure/site.mjs";
export const dynamic = "force-static";
export default function robots() {
  return isPublic
    ? {
        rules: { userAgent: "*", allow: "/" },
        sitemap: origin + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
