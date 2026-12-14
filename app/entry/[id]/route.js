import { singleEntry } from "../../../infrastructure/server.mjs";
export const dynamic = "force-static";
export function generateStaticParams() {
  return [{ id: "26328" }];
}
export async function GET(request, { params }) {
  const { id } = await params;
  const record = /^(0|[1-9]\d{0,4})$/.test(id) ? singleEntry(Number(id)) : null;
  return record
    ? Response.json(record, { headers: { "X-Robots-Tag": "noindex" } })
    : new Response(null, { status: 404 });
}
