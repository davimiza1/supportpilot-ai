import { demoStore } from "../../../lib/demo-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ticketId = Number(new URL(request.url).searchParams.get("ticketId"));
  if (!Number.isInteger(ticketId) || ticketId < 1) {
    return Response.json({ error: "Valid ticketId required" }, { status: 400 });
  }
  return Response.json({ replies: demoStore.replies.filter((reply) => reply.ticketId === ticketId) });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as { ticketId?: number; body?: string };
  const ticketId = Number(payload.ticketId);
  const body = payload.body?.trim() ?? "";
  if (!Number.isInteger(ticketId) || ticketId < 1 || !body) {
    return Response.json({ error: "Ticket and reply are required" }, { status: 400 });
  }
  const reply = { id: demoStore.nextReplyId++, ticketId, body, createdAt: new Date().toISOString() };
  demoStore.replies.push(reply);
  return Response.json({ reply }, { status: 201 });
}
