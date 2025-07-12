import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  documentId: text("document_id").notNull().unique(),
  type: text("type").notNull(), // 'court_filing', 'flight_log', 'contact_list', etc.
  dateField: timestamp("date_field"),
  pages: integer("pages"),
  status: text("status").notNull().default("verified"), // 'verified', 'partial', 'pending'
  sourceUrl: text("source_url"),
  content: text("content"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const names = pgTable("names", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  mentionCount: integer("mention_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const documentNames = pgTable("document_names", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documents.id),
  nameId: integer("name_id").notNull().references(() => names.id),
  mentionCount: integer("mention_count").notNull().default(1),
  context: text("context"),
});

export const connections = pgTable("connections", {
  id: serial("id").primaryKey(),
  sourceNameId: integer("source_name_id").notNull().references(() => names.id),
  targetNameId: integer("target_name_id").notNull().references(() => names.id),
  documentId: integer("document_id").notNull().references(() => documents.id),
  connectionType: text("connection_type").notNull(), // 'co_mentioned', 'flight_together', etc.
  strength: integer("strength").notNull().default(1),
  context: text("context"),
});

export const timelineEvents = pgTable("timeline_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: timestamp("date").notNull(),
  eventType: text("event_type").notNull(), // 'document_release', 'court_filing', 'flight_record'
  documentId: integer("document_id").references(() => documents.id),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const documentsRelations = relations(documents, ({ many }) => ({
  documentNames: many(documentNames),
  connections: many(connections),
  timelineEvents: many(timelineEvents),
}));

export const namesRelations = relations(names, ({ many }) => ({
  documentNames: many(documentNames),
  sourceConnections: many(connections, { relationName: "sourceConnections" }),
  targetConnections: many(connections, { relationName: "targetConnections" }),
}));

export const documentNamesRelations = relations(documentNames, ({ one }) => ({
  document: one(documents, {
    fields: [documentNames.documentId],
    references: [documents.id],
  }),
  name: one(names, {
    fields: [documentNames.nameId],
    references: [names.id],
  }),
}));

export const connectionsRelations = relations(connections, ({ one }) => ({
  document: one(documents, {
    fields: [connections.documentId],
    references: [documents.id],
  }),
  sourceName: one(names, {
    fields: [connections.sourceNameId],
    references: [names.id],
    relationName: "sourceConnections",
  }),
  targetName: one(names, {
    fields: [connections.targetNameId],
    references: [names.id],
    relationName: "targetConnections",
  }),
}));

export const timelineEventsRelations = relations(timelineEvents, ({ one }) => ({
  document: one(documents, {
    fields: [timelineEvents.documentId],
    references: [documents.id],
  }),
}));

// Insert schemas
export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export const insertNameSchema = createInsertSchema(names).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentNameSchema = createInsertSchema(documentNames).omit({
  id: true,
});

export const insertConnectionSchema = createInsertSchema(connections).omit({
  id: true,
});

export const insertTimelineEventSchema = createInsertSchema(timelineEvents).omit({
  id: true,
  createdAt: true,
});

// Types
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Name = typeof names.$inferSelect;
export type InsertName = z.infer<typeof insertNameSchema>;
export type DocumentName = typeof documentNames.$inferSelect;
export type InsertDocumentName = z.infer<typeof insertDocumentNameSchema>;
export type Connection = typeof connections.$inferSelect;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;
export type TimelineEvent = typeof timelineEvents.$inferSelect;
export type InsertTimelineEvent = z.infer<typeof insertTimelineEventSchema>;
