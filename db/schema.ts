import {
  pgTable,
  text,
  timestamp,
  boolean,
  pgEnum,
  uuid,
  integer,
  index,
} from "drizzle-orm/pg-core";

// ============================================
// ENUMS
// ============================================

/**
 * Todo status enum
 * Represents the Kanban column a todo belongs to
 */
export const todoStatusEnum = pgEnum("todo_status", [
  "todo",
  "in-progress",
  "completed",
]);

/**
 * Todo priority enum
 * Determines visual priority and sorting
 */
export const todoPriorityEnum = pgEnum("todo_priority", [
  "low",
  "medium",
  "high",
]);

/**
 * Todo category enum
 * Used for filtering and organization
 */
export const todoCategoryEnum = pgEnum("todo_category", [
  "work",
  "personal",
  "health",
  "finance",
  "other",
]);

// ============================================
// BETTER AUTH TABLES
// ============================================

/**
 * User table - managed by Better Auth
 * Contains core user identity information
 */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/**
 * Session table - managed by Better Auth
 * Tracks active user sessions
 */
export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

/**
 * Account table - managed by Better Auth
 * Links users to OAuth providers (extensible for future social logins)
 */
export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/**
 * Verification table - managed by Better Auth
 * Stores email verification tokens
 */
export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// APPLICATION TABLES
// ============================================

/**
 * Todos table - main application data
 * Stores all todo items with full metadata
 */
export const todos = pgTable(
  "todos",
  {
    // Primary key - UUID for distributed ID generation
    id: uuid("id").defaultRandom().primaryKey(),

    // Foreign key to user - required for data isolation
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    // Core todo fields
    title: text("title").notNull(),
    description: text("description"),

    // Status and organization
    status: todoStatusEnum("status").notNull().default("todo"),
    priority: todoPriorityEnum("priority").notNull().default("medium"),
    category: todoCategoryEnum("category").default("other"),

    // Due date - nullable for todos without deadlines
    dueDate: timestamp("due_date", { mode: "date" }),

    // Ordering within columns
    // Higher order = lower in list; allows reordering via drag-drop
    order: integer("order").notNull().default(0),

    // Timestamps for auditing
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),

    // Sync tracking - stores localStorage ID to prevent duplicates
    // When user signs in, we check if localId already exists
    syncedFromLocalId: text("synced_from_local_id"),
  },
  (table) => ({
    // Indexes for performance optimization
    userIdIdx: index("todos_user_id_idx").on(table.userId),
    statusIdx: index("todos_status_idx").on(table.status),
    dueDateIdx: index("todos_due_date_idx").on(table.dueDate),
    userStatusIdx: index("todos_user_status_idx").on(table.userId, table.status),
  })
);

// ============================================
// TYPE EXPORTS
// ============================================

/**
 * Inferred types from schema
 * Use these throughout the application for type safety
 */
export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;

export type Session = typeof session.$inferSelect;
export type NewSession = typeof session.$inferInsert;

export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;

// Enum value types
export type TodoStatus = (typeof todoStatusEnum.enumValues)[number];
export type TodoPriority = (typeof todoPriorityEnum.enumValues)[number];
export type TodoCategory = (typeof todoCategoryEnum.enumValues)[number];
