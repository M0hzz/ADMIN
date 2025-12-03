import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const listIntersections = pgTable("list_intersections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  list1: jsonb("list1").notNull(),
  list2: jsonb("list2").notNull(),
  intersection: jsonb("intersection").notNull(),
  options: jsonb("options").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertListIntersectionSchema = createInsertSchema(listIntersections).pick({
  list1: true,
  list2: true,
  intersection: true,
  options: true,
});

export const listIntersectionRequestSchema = z.object({
  list1: z.array(z.string()).min(1, "List 1 cannot be empty").max(50000, "List 1 cannot exceed 50,000 items"),
  list2: z.array(z.string()).min(1, "List 2 cannot be empty").max(50000, "List 2 cannot exceed 50,000 items"),
  caseSensitive: z.boolean().default(false),
  trimWhitespace: z.boolean().default(true),
  partialMatch: z.boolean().default(false),
}).refine(
  (data) => {
    if (data.partialMatch && (data.list1.length > 5000 || data.list2.length > 5000)) {
      return false;
    }
    return true;
  },
  {
    message: "Partial matching is limited to 5,000 items per list due to performance constraints",
  }
);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertListIntersection = z.infer<typeof insertListIntersectionSchema>;
export type ListIntersection = typeof listIntersections.$inferSelect;
export type ListIntersectionRequest = z.infer<typeof listIntersectionRequestSchema>;

export interface ListIntersectionResult {
  common: string[];
  list1Only: string[];
  list2Only: string[];
  stats: {
    list1Count: number;
    list2Count: number;
    intersectionCount: number;
    intersectionPercentage: number;
  };
}
