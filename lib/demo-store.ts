export type SavedReply = {
  id: number;
  ticketId: number;
  body: string;
  createdAt: string;
};

export type SavedTicketState = {
  ticketId: number;
  status: string;
  priority: string;
  updatedAt: string;
};

type DemoStore = {
  replies: SavedReply[];
  states: SavedTicketState[];
  nextReplyId: number;
};

const globalStore = globalThis as typeof globalThis & { supportPilotStore?: DemoStore };

export const demoStore = globalStore.supportPilotStore ??= {
  replies: [],
  states: [],
  nextReplyId: 1,
};
