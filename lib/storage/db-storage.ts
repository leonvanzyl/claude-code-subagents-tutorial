import { db } from "@/db";
import { todos } from "@/db/schema";
import { eq, and, between, asc, desc } from "drizzle-orm";
import type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  TodoStatus,
} from "@/types/todo";
import type { TodoStorage } from "./types";
import { sanitizeTitle, sanitizeDescription, sanitizeUserId } from "./sanitize";

/**
 * Database implementation of TodoStorage
 * Used for authenticated users
 */
export class DatabaseTodoStorage implements TodoStorage {
  private userId: string;

  constructor(userId: string) {
    // Validate and sanitize user ID to prevent injection attacks
    this.userId = sanitizeUserId(userId);
  }

  async getAll(): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(eq(todos.userId, this.userId))
      .orderBy(asc(todos.order));

    return result.map(this.mapToTodo);
  }

  async getById(id: string): Promise<Todo | null> {
    const result = await db
      .select()
      .from(todos)
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .limit(1);

    return result[0] ? this.mapToTodo(result[0]) : null;
  }

  async getByStatus(status: TodoStatus): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
      .orderBy(asc(todos.order));

    return result.map(this.mapToTodo);
  }

  async getByDateRange(start: Date, end: Date): Promise<Todo[]> {
    const result = await db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.userId, this.userId),
          between(todos.dueDate, start, end)
        )
      )
      .orderBy(asc(todos.dueDate));

    return result.map(this.mapToTodo);
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const status = input.status || "todo";

    // Sanitize inputs to prevent XSS and SQL injection
    const sanitizedTitle = sanitizeTitle(input.title);
    const sanitizedDescription = sanitizeDescription(input.description);

    // Get next order for the status
    const maxOrderResult = await db
      .select({ order: todos.order })
      .from(todos)
      .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
      .orderBy(desc(todos.order))
      .limit(1);

    const nextOrder = (maxOrderResult[0]?.order ?? -1) + 1;

    const [newTodo] = await db
      .insert(todos)
      .values({
        userId: this.userId,
        title: sanitizedTitle,
        description: sanitizedDescription,
        status,
        priority: input.priority || "medium",
        category: input.category || null,
        dueDate: input.dueDate || null,
        order: nextOrder,
      })
      .returning();

    return this.mapToTodo(newTodo);
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo> {
    // Sanitize title and description if provided
    const updateData: any = {
      ...(input.status !== undefined && { status: input.status }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.dueDate !== undefined && { dueDate: input.dueDate }),
      ...(input.order !== undefined && { order: input.order }),
      updatedAt: new Date(),
    };

    if (input.title !== undefined) {
      updateData.title = sanitizeTitle(input.title);
    }

    if (input.description !== undefined) {
      updateData.description = sanitizeDescription(input.description);
    }

    const [updated] = await db
      .update(todos)
      .set(updateData)
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .returning();

    if (!updated) {
      throw new Error(`Todo not found: ${id}`);
    }

    return this.mapToTodo(updated);
  }

  async updateStatus(
    id: string,
    status: TodoStatus,
    order?: number
  ): Promise<Todo> {
    // If no order provided, get next order for target status
    let targetOrder = order;
    if (targetOrder === undefined) {
      const maxOrderResult = await db
        .select({ order: todos.order })
        .from(todos)
        .where(and(eq(todos.userId, this.userId), eq(todos.status, status)))
        .orderBy(desc(todos.order))
        .limit(1);

      targetOrder = (maxOrderResult[0]?.order ?? -1) + 1;
    }

    const [updated] = await db
      .update(todos)
      .set({
        status,
        order: targetOrder,
        updatedAt: new Date(),
      })
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)))
      .returning();

    if (!updated) {
      throw new Error(`Todo not found: ${id}`);
    }

    return this.mapToTodo(updated);
  }

  async delete(id: string): Promise<void> {
    await db
      .delete(todos)
      .where(and(eq(todos.id, id), eq(todos.userId, this.userId)));
  }

  async deleteCompleted(): Promise<number> {
    const result = await db
      .delete(todos)
      .where(
        and(eq(todos.userId, this.userId), eq(todos.status, "completed"))
      )
      .returning({ id: todos.id });

    return result.length;
  }

  async reorder(todoIds: string[], status: TodoStatus): Promise<void> {
    // Update each todo's order in a transaction
    await db.transaction(async (tx) => {
      for (let i = 0; i < todoIds.length; i++) {
        await tx
          .update(todos)
          .set({
            status,
            order: i,
            updatedAt: new Date(),
          })
          .where(and(eq(todos.id, todoIds[i]), eq(todos.userId, this.userId)));
      }
    });
  }

  /**
   * Map database row to Todo type
   */
  private mapToTodo(row: typeof todos.$inferSelect): Todo {
    return {
      id: row.id,
      userId: row.userId,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      category: row.category,
      dueDate: row.dueDate,
      order: row.order,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
