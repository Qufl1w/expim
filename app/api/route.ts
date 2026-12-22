import { database, change, report, Invalid } from "../../lib/store";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  try {
    return Response.json(
      report(
        database(),
        q.get("start") || undefined,
        q.get("end") || undefined,
      ),
    );
  } catch (e) {
    if (e instanceof Invalid)
      return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  try {
    change(database(), await req.json());
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof Invalid)
      return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
