# Phase 2: Database Schema

## Overview

This document defines the complete database schema using Drizzle ORM. The schema includes:
1. Better Auth tables (auto-generated)
2. Application tables (todos)

---

## Task 2.1: Create Schema File

### Create `db/schema.ts`

```typescript
import {
  pgTable,
  text,
  timestamp,
  boolean,
  pgEnum,
  uuid,
  integer,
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
export const todos = pgTable("todos", {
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
});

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
```

---

## Task 2.2: Generate Better Auth Schema

Better Auth can auto-generate its required tables. Run:

```bash
npx @better-auth/cli generate
```

This command:
1. Reads your `lib/auth.ts` configuration
2. Generates SQL for required tables
3. Outputs to console or file

**Note**: The schema above already includes Better Auth tables manually defined. If using the CLI, it will create equivalent tables.

---

## Task 2.3: Push Schema to Database

### Development (Direct Push)

For development, push schema directly:

```bash
npm run db:push
```

This command:
1. Connects to DATABASE_URL
2. Compares schema to database
3. Applies changes directly (no migration files)

### Production (Migration Files)

For production, generate migration files:

```bash
npm run db:generate
```

This creates SQL migration files in `./drizzle/` directory.

Apply migrations:

```bash
npm run db:migrate
```

---

## Database Schema Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                           user                                   │
├─────────────────────────────────────────────────────────────────┤
│ id              TEXT         PK                                  │
│ name            TEXT         NOT NULL                            │
│ email           TEXT         NOT NULL, UNIQUE                    │
│ email_verified  BOOLEAN      DEFAULT false                       │
│ image           TEXT         NULLABLE                            │
│ created_at      TIMESTAMP    DEFAULT now()                       │
│ updated_at      TIMESTAMP    DEFAULT now()                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                          session                                 │
├─────────────────────────────────────────────────────────────────┤
│ id              TEXT         PK                                  │
│ expires_at      TIMESTAMP    NOT NULL                            │
│ token           TEXT         NOT NULL, UNIQUE                    │
│ ip_address      TEXT         NULLABLE                            │
│ user_agent      TEXT         NULLABLE                            │
│ user_id         TEXT         FK → user.id, CASCADE DELETE        │
│ created_at      TIMESTAMP    DEFAULT now()                       │
│ updated_at      TIMESTAMP    DEFAULT now()                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                          account                                 │
├─────────────────────────────────────────────────────────────────┤
│ id              TEXT         PK                                  │
│ account_id      TEXT         NOT NULL                            │
│ provider_id     TEXT         NOT NULL                            │
│ user_id         TEXT         FK → user.id, CASCADE DELETE        │
│ access_token    TEXT         NULLABLE                            │
│ refresh_token   TEXT         NULLABLE                            │
│ ... (OAuth fields)                                               │
│ password        TEXT         NULLABLE (for email/password)       │
│ created_at      TIMESTAMP    DEFAULT now()                       │
│ updated_at      TIMESTAMP    DEFAULT now()                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        verification                              │
├─────────────────────────────────────────────────────────────────┤
│ id              TEXT         PK                                  │
│ identifier      TEXT         NOT NULL                            │
│ value           TEXT         NOT NULL                            │
│ expires_at      TIMESTAMP    NOT NULL                            │
│ created_at      TIMESTAMP    DEFAULT now()                       │
│ updated_at      TIMESTAMP    DEFAULT now()                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                           todos                                  │
├─────────────────────────────────────────────────────────────────┤
│ id                    UUID         PK, DEFAULT random            │
│ user_id               TEXT         FK → user.id, CASCADE DELETE  │
│ title                 TEXT         NOT NULL                      │
│ description           TEXT         NULLABLE                      │
│ status                ENUM         DEFAULT 'todo'                │
│ priority              ENUM         DEFAULT 'medium'              │
│ category              ENUM         DEFAULT 'other'               │
│ due_date              TIMESTAMP    NULLABLE                      │
│ order                 INTEGER      DEFAULT 0                     │
│ created_at            TIMESTAMP    DEFAULT now()                 │
│ updated_at            TIMESTAMP    DEFAULT now()                 │
│ synced_from_local_id  TEXT         NULLABLE                      │
└─────────────────────────────────────────────────────────────────┘

ENUMS:
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ todo_status     │  │ todo_priority   │  │ todo_category   │
├─────────────────┤  ├─────────────────┤  ├─────────────────┤
│ 'todo'          │  │ 'low'           │  │ 'work'          │
│ 'in-progress'   │  │ 'medium'        │  │ 'personal'      │
│ 'completed'     │  │ 'high'          │  │ 'health'        │
└─────────────────┘  └─────────────────┘  │ 'finance'       │
                                          │ 'other'         │
                                          └─────────────────┘
```

---

## Indexes (Performance Optimization)

Add indexes for common queries:

```typescript
// Add to db/schema.ts

import { index } from "drizzle-orm/pg-core";

// Create indexes
export const todosUserIdIdx = index("todos_user_id_idx").on(todos.userId);
export const todosStatusIdx = index("todos_status_idx").on(todos.status);
export const todosDueDateIdx = index("todos_due_date_idx").on(todos.dueDate);
export const todosUserStatusIdx = index("todos_user_status_idx").on(
  todos.userId,
  todos.status
);
```

**Rationale for indexes:**
- `todos_user_id_idx`: All queries filter by userId (data isolation)
- `todos_status_idx`: Kanban board groups by status
- `todos_due_date_idx`: Calendar view queries by date range
- `todos_user_status_idx`: Composite for most common query pattern

---

## Verification Checklist

- [ ] `db/schema.ts` created with all tables and enums
- [ ] `npm run db:push` executes without errors
- [ ] Tables visible in database (check with `npm run db:studio`)
- [ ] All enum values match TypeScript types
- [ ] Foreign key constraints working (test cascade delete)
- [ ] Indexes created for performance

---

## Common Issues & Solutions

### Issue: "Enum already exists"
**Solution**: Drop existing enum before push:
```sql
DROP TYPE IF EXISTS todo_status CASCADE;
DROP TYPE IF EXISTS todo_priority CASCADE;
DROP TYPE IF EXISTS todo_category CASCADE;
```

### Issue: "Relation user does not exist"
**Solution**: Ensure Better Auth tables are created first. Run the Better Auth CLI or ensure user table is defined before todos table in schema.

### Issue: "UUID extension not available"
**Solution**: Enable the uuid-ossp extension:
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```
Or use `gen_random_uuid()` which is built into PostgreSQL 13+.

### Issue: Timezone issues with timestamps
**Solution**: The schema uses `timestamp` without timezone. For timezone-aware timestamps, use:
```typescript
dueDate: timestamp("due_date", { withTimezone: true, mode: "date" }),
```
