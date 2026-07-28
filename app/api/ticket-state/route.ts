import { demoStore } from "../../../lib/demo-store";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ states: demoStore.states });
}

export async function POST(request: Request) {
  const payload = (await request.json()) as { ticketId?: number; status?: string; priority?: string };
  const ticketId = Number(payload.ticketId);
  const status = payload.status ?? "open";
  const priority = payload.priority ?? "Normal";
  if (!Number.isInteger(ticketId) || !["open", "resolved", "archived"].includes(status)) {
    return Response.json({ error: "Invalid ticket state" }, { status: 400 });
  }
  const state = { ticketId, status, priority, updatedAt: new Date().toISOString() };
  const index = demoStore.states.findIndex((item) => item.ticketId === ticketId);
  if (index >= 0) demoStore.states[index] = state;
  else demoStore.states.push(state);
  return Response.json({ state });
}
