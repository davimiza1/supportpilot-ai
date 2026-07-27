import { and, asc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { replies } from "../../../db/schema";
import { getChatGPTUser } from "../../chatgpt-auth";

export const dynamic = "force-dynamic";

async function currentUser() {
  return (await getChatGPTUser()) ??
    (process.env.NODE_ENV === "development"
      ? { email: "demo@supportpilot.local", displayName: "Demo Agent" }
      : null);
}

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const ticketId = Number(new URL(request.url).searchParams.get("ticketId"));
  if (!Number.isInteger(ticketId) || ticketId < 1) {
    return Response.json({ error: "Valid ticketId required" }, { status: 400 });
  }
  const rows = await getDb().select().from(replies)
    .where(and(eq(replies.ticketId, ticketId), eq(replies.ownerEmail, user.email)))
    .orderBy(asc(replies.id));
  return Response.json({ replies: rows });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const payload = (await request.json()) as { ticketId?: number; body?: string };
  const ticketId = Number(payload.ticketId);
  const body = payload.body?.trim() ?? "";
  if (!Number.isInteger(ticketId) || ticketId < 1 || !body) {
    return Response.json({ error: "Ticket and reply are required" }, { status: 400 });
  }
  const [saved] = await getDb().insert(replies).values({
    ticketId,
    ownerEmail: user.email,
    body,
    createdAt: new Date().toISOString(),
  }).returning();
  return Response.json({ reply: saved }, { status: 201 });
}
