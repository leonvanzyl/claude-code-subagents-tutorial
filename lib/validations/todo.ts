import { z } from "zod";

/**
 * Schema for creating a new todo
 */
export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or less"),
  description: z
    .string()
    .max(2000, "Description must be 2000 characters or less")
    .optional()
    .transform((val) => val || null),
  status: z
    .enum(["todo", "in-progress", "completed"])
    .optional()
    .default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  category: z
    .enum(["work", "personal", "health", "finance", "other"])
    .optional()
    .transform((val) => val || null),
  dueDate: z
    .union([z.string(), z.date()])
    .optional()
    .transform((val) => {
      if (!val) return null;
      if (val instanceof Date) return val;
      return new Date(val);
    }),
});

/**
 * Schema for updating a todo
 */
export const updateTodoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["todo", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  category: z
    .enum(["work", "personal", "health", "finance", "other"])
    .nullable()
    .optional(),
  dueDate: z
    .union([z.string(), z.date(), z.null()])
    .optional()
    .transform((val) => {
      if (val === null || val === undefined) return val;
      if (val instanceof Date) return val;
      return new Date(val);
    }),
  order: z.number().int().min(0).optional(),
});

/**
 * Schema for updating todo status (drag-drop)
 */
export const updateStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["todo", "in-progress", "completed"]),
  order: z.number().int().min(0).optional(),
});

/**
 * Schema for reordering todos
 */
export const reorderSchema = z.object({
  todoIds: z.array(z.string().uuid()),
  status: z.enum(["todo", "in-progress", "completed"]),
});

/**
 * Inferred types from schemas
 */
export type CreateTodoSchemaType = z.infer<typeof createTodoSchema>;
export type UpdateTodoSchemaType = z.infer<typeof updateTodoSchema>;
export type UpdateStatusSchemaType = z.infer<typeof updateStatusSchema>;
export type ReorderSchemaType = z.infer<typeof reorderSchema>;
