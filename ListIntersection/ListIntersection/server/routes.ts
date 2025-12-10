import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { listIntersectionRequestSchema, type ListIntersectionResult } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // API route to process list intersection
  app.post("/api/intersection", async (req, res) => {
    try {
      // Validate request body
      const validatedData = listIntersectionRequestSchema.parse(req.body);
      const { list1, list2, caseSensitive, trimWhitespace, partialMatch } = validatedData;

      // Process the lists
      let processedList1 = [...list1];
      let processedList2 = [...list2];

      // Apply trimming if enabled
      if (trimWhitespace) {
        processedList1 = processedList1.map(item => item.trim());
        processedList2 = processedList2.map(item => item.trim());
      }

      // Apply case sensitivity if disabled
      if (!caseSensitive) {
        processedList1 = processedList1.map(item => item.toLowerCase());
        processedList2 = processedList2.map(item => item.toLowerCase());
      }

      // Filter out empty strings to prevent universal matches in partial mode
      processedList1 = processedList1.filter(item => item.length > 0);
      processedList2 = processedList2.filter(item => item.length > 0);

      // Remove duplicates within each list
      const uniqueList1 = Array.from(new Set(processedList1));
      const uniqueList2 = Array.from(new Set(processedList2));

      // Find intersection based on match type
      let common: string[];
      let list1Only: string[];
      let list2Only: string[];

      if (partialMatch) {
        // Optimized partial matching using Set for faster lookups
        const matchedInList1 = new Set<string>();
        const matchedInList2 = new Set<string>();

        uniqueList1.forEach(item1 => {
          for (const item2 of uniqueList2) {
            if (item1.includes(item2) || item2.includes(item1)) {
              matchedInList1.add(item1);
              matchedInList2.add(item2);
            }
          }
        });

        common = uniqueList1.filter(item => matchedInList1.has(item));
        list1Only = uniqueList1.filter(item => !matchedInList1.has(item));
        list2Only = uniqueList2.filter(item => !matchedInList2.has(item));
      } else {
        // Exact matching with Set for O(1) lookup
        const set2 = new Set(uniqueList2);
        const set1 = new Set(uniqueList1);

        common = uniqueList1.filter(item => set2.has(item));
        list1Only = uniqueList1.filter(item => !set2.has(item));
        list2Only = uniqueList2.filter(item => !set1.has(item));
      }

      // Calculate statistics
      const stats = {
        list1Count: uniqueList1.length,
        list2Count: uniqueList2.length,
        intersectionCount: common.length,
        intersectionPercentage: uniqueList1.length > 0 || uniqueList2.length > 0 
          ? Math.round((common.length / Math.max(uniqueList1.length, uniqueList2.length)) * 100)
          : 0
      };

      const result: ListIntersectionResult = {
        common,
        list1Only,
        list2Only,
        stats
      };

      // Store the intersection for potential future reference
      await storage.createListIntersection({
        list1: uniqueList1,
        list2: uniqueList2,
        intersection: common,
        options: { caseSensitive, trimWhitespace, partialMatch }
      });

      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: "Validation error",
          errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
      } else {
        console.error('Error processing intersection:', error);
        res.status(500).json({
          message: error instanceof Error ? error.message : "Internal server error"
        });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
