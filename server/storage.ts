import { 
  documents, 
  names, 
  documentNames, 
  connections, 
  timelineEvents,
  type Document, 
  type Name, 
  type DocumentName, 
  type Connection, 
  type TimelineEvent,
  type InsertDocument, 
  type InsertName, 
  type InsertDocumentName, 
  type InsertConnection, 
  type InsertTimelineEvent 
} from "@shared/schema";
import { db } from "./db";
import { eq, like, desc, count, sql, and, or } from "drizzle-orm";

export const storage = {
  // Dashboard stats
  async getDashboardStats() {
    try {
      const [docCount] = await db.select({ count: sql<number>`count(*)` }).from(documents);
      const [nameCount] = await db.select({ count: sql<number>`count(*)` }).from(names);
      const [connectionCount] = await db.select({ count: sql<number>`count(*)` }).from(connections);

      return {
        totalDocuments: docCount.count || 0,
        uniqueNames: nameCount.count || 0,
        totalConnections: connectionCount.count || 0,
        recentActivity: []
      };
    } catch (error) {
      console.error("Dashboard stats error:", error);
      throw error;
    }
  },

  // Documents
  async getDocuments(options: { page: number; limit: number; type?: string; search?: string }) {
    try {
      const { page, limit, type, search } = options;
      const offset = (page - 1) * limit;

      let query = db.select().from(documents);

      if (type) {
        query = query.where(eq(documents.type, type));
      }

      if (search) {
        query = query.where(like(documents.title, `%${search}%`));
      }

      const results = await query.limit(limit).offset(offset).orderBy(desc(documents.createdAt));

      return {
        documents: results,
        pagination: {
          page,
          limit,
          total: results.length
        }
      };
    } catch (error) {
      console.error("Get documents error:", error);
      throw error;
    }
  },

  async getDocument(id: number) {
    try {
      const [result] = await db.select().from(documents).where(eq(documents.id, id));
      return result;
    } catch (error) {
      console.error("Get document error:", error);
      throw error;
    }
  },

  async createDocument(data: InsertDocument) {
    try {
      const [result] = await db.insert(documents).values(data).returning();
      return result;
    } catch (error) {
      console.error("Create document error:", error);
      throw error;
    }
  },

  // Names
  async getNames(options: { search?: string; limit: number }) {
    try {
      const { search, limit } = options;

      let query = db.select().from(names);

      if (search) {
        query = query.where(like(names.fullName, `%${search}%`));
      }

      const results = await query.limit(limit).orderBy(desc(names.mentionCount));
      return results;
    } catch (error) {
      console.error("Get names error:", error);
      throw error;
    }
  },

  async getName(id: number) {
    try {
      const [result] = await db.select().from(names).where(eq(names.id, id));
      return result;
    } catch (error) {
      console.error("Get name error:", error);
      throw error;
    }
  },

  async createName(data: InsertName) {
    try {
      const [result] = await db.insert(names).values(data).returning();
      return result;
    } catch (error) {
      console.error("Create name error:", error);
      throw error;
    }
  },

  // Network data
  async getNetworkData(options: { filter?: string; layout?: string }) {
    try {
      // Get all names with their mention counts
      const namesList = await db.select().from(names);

      // Get all connections
      const connectionsList = await db
        .select({
          sourceId: connections.sourceNameId,
          targetId: connections.targetNameId,
          strength: connections.strength,
          type: connections.connectionType
        })
        .from(connections);

      // Build nodes
      const nodes = namesList.map(name => ({
        id: name.id.toString(),
        name: name.fullName,
        mentionCount: name.mentionCount,
        type: 'person'
      }));

      // Build edges
      const edges = connectionsList.map(conn => ({
        source: conn.sourceId.toString(),
        target: conn.targetId.toString(),
        weight: conn.strength,
        type: conn.type
      }));

      return { nodes, edges };
    } catch (error) {
      console.error("Get network data error:", error);
      throw error;
    }
  },

  // Timeline events
  async getTimelineEvents() {
    try {
      const results = await db.select().from(timelineEvents).orderBy(desc(timelineEvents.date));
      return results;
    } catch (error) {
      console.error("Get timeline events error:", error);
      throw error;
    }
  },

  async createTimelineEvent(data: InsertTimelineEvent) {
    try {
      const [result] = await db.insert(timelineEvents).values(data).returning();
      return result;
    } catch (error) {
      console.error("Create timeline event error:", error);
      throw error;
    }
  },

  // Search
  async search(query: string, type?: string) {
    try {
      const conditions = [];

      if (type && type !== 'all') {
        conditions.push(eq(documents.type, type));
      }

      conditions.push(
        or(
          like(documents.title, `%${query}%`),
          like(documents.content, `%${query}%`)
        )
      );

      const docs = await db
        .select()
        .from(documents)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .limit(10);

      const nameResults = await db.select().from(names)
        .where(like(names.fullName, `%${query}%`))
        .limit(10);

      return {
        documents: docs,
        names: nameResults,
        totalResults: docs.length + nameResults.length
      };
    } catch (error) {
      console.error("Search error:", error);
      throw error;
    }
  },

  // Export
  async exportData(format: 'csv' | 'json' | 'pdf', type?: string) {
    try {
      const docs = await db.select().from(documents);
      const namesList = await db.select().from(names);
      const connectionsList = await db.select().from(connections);

      const data = {
        documents: docs,
        names: namesList,
        connections: connectionsList,
        exportedAt: new Date().toISOString()
      };

      switch (format) {
        case 'json':
          return JSON.stringify(data, null, 2);
        case 'csv':
          const csvHeader = 'ID,Title,Type,Date,Status,Pages\n';
          const csvRows = docs.map(doc => 
            `${doc.id},"${doc.title}","${doc.type}","${doc.dateField || ''}","${doc.status}",${doc.pages || 0}`
          ).join('\n');
          return csvHeader + csvRows;
        case 'pdf':
          return Buffer.from(`Legal Document Analysis Report\n\nGenerated: ${new Date().toISOString()}\n\nTotal Documents: ${docs.length}\nTotal Names: ${namesList.length}\nTotal Connections: ${connectionsList.length}\n\nThis is a placeholder PDF export. In production, use a PDF library like PDFKit.`);
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      console.error("Export error:", error);
      throw error;
    }
  }
};