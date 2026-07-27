import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const replies = sqliteTable("replies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ticketId: integer("ticket_id").notNull(),
  ownerEmail: text("owner_email").notNull(),
  body: text("body").notNull(),
  createdAt: text("created_at").notNull(),
});

export const ticketStates = sqliteTable("ticket_states", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ticketId: integer("ticket_id").notNull(),
  ownerEmail: text("owner_email").notNull(),
  status: text("status").notNull(),
  priority: text("priority").notNull(),
  updatedAt: text("updated_at").notNull(),
});
