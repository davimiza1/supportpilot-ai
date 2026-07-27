import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { ticketStates } from "../../../db/schema";
import { getChatGPTUser } from "../../chatgpt-auth";

export const dynamic = "force-dynamic";

async function currentUser() {
  return (await getChatGPTUser()) ??
    (process.env.NODE_ENV === "development"
      ? { email: "demo@supportpilot.local" }
      : null);
}

export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const states = await getDb().select().from(ticketStates)
    .where(eq(ticketStates.ownerEmail, user.email));
  return Response.json({ states });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  const payload = (await request.json()) as { ticketId?: number; status?: string; priority?: string };
  const ticketId = Number(payload.ticketId);
  const status = payload.status ?? "open";
  const priority = payload.priority ?? "Normal";
  if (!Number.isInteger(ticketId) || !["open", "resolved", "archived"].includes(status)) {
    return Response.json({ error: "Invalid ticket state" }, { status: 400 });
  }

  const db = getDb();
  const existing = await db.select({ id: ticketStates.id }).from(ticketStates)
    .where(and(eq(ticketStates.ticketId, ticketId), eq(ticketStates.ownerEmail, user.email)))
    .limit(1);
  const values = { ticketId, ownerEmail: user.email, status, priority, updatedAt: new Date().toISOString() };
  if (existing[0]) {
    await db.update(ticketStates).set(values).where(eq(ticketStates.id, existing[0].id));
  } else {
    await db.insert(ticketStates).values(values);
  }
  return Response.json({ state: values });
}
