import { type User, type InsertUser, type ListIntersection, type InsertListIntersection } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createListIntersection(intersection: InsertListIntersection): Promise<ListIntersection>;
  getListIntersection(id: string): Promise<ListIntersection | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private listIntersections: Map<string, ListIntersection>;

  constructor() {
    this.users = new Map();
    this.listIntersections = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createListIntersection(insertIntersection: InsertListIntersection): Promise<ListIntersection> {
    const id = randomUUID();
    const intersection: ListIntersection = { ...insertIntersection, id };
    this.listIntersections.set(id, intersection);
    return intersection;
  }

  async getListIntersection(id: string): Promise<ListIntersection | undefined> {
    return this.listIntersections.get(id);
  }
}

export const storage = new MemStorage();
