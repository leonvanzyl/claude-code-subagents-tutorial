# Phase 1: Project Setup

## Current Project State

The project is a fresh Next.js 16.1.1 installation with:
- React 19.2.3
- Tailwind CSS v4 (PostCSS-based configuration)
- TypeScript with strict mode
- Path alias `@/*` configured
- Neo-Brutalism design system in `globals.css`

---

## Task 1.1: Install Dependencies

### Production Dependencies

```bash
npm install better-auth drizzle-orm postgres zod
```

| Package | Version | Purpose |
|---------|---------|---------|
| `better-auth` | latest | Authentication framework |
| `drizzle-orm` | latest | Type-safe ORM for PostgreSQL |
| `postgres` | latest | PostgreSQL driver (node-postgres) |
| `zod` | latest | Schema validation for inputs |

### Development Dependencies

```bash
npm install -D drizzle-kit @types/pg
```

| Package | Version | Purpose |
|---------|---------|---------|
| `drizzle-kit` | latest | Drizzle CLI for migrations |
| `@types/pg` | latest | TypeScript types for postgres |

### Final package.json Dependencies

```json
{
  "dependencies": {
    "better-auth": "^1.x.x",
    "drizzle-orm": "^0.36.x",
    "next": "16.1.1",
    "postgres": "^3.x.x",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "zod": "^3.x.x"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/pg": "^8.x.x",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "drizzle-kit": "^0.30.x",
    "eslint": "^9",
    "eslint-config-next": "16.1.1",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

---

## Task 1.2: Environment Variables

### Create `.env.local`

```env
# Database Configuration
# For local development, use a local PostgreSQL instance
# For production, use Neon, Supabase, or any PostgreSQL provider
DATABASE_URL=postgresql://postgres:password@localhost:5432/kanban_todos

# Better Auth Configuration
# Generate a secure secret: openssl rand -base64 32
BETTER_AUTH_SECRET=your-32-character-minimum-secret-key-here
BETTER_AUTH_URL=http://localhost:3000

# Optional: For production
# BETTER_AUTH_URL=https://your-domain.com
```

### Create `.env.example` (for team reference)

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@host:5432/database

# Better Auth Configuration
BETTER_AUTH_SECRET=generate-with-openssl-rand-base64-32
BETTER_AUTH_URL=http://localhost:3000
```

### Add to `.gitignore`

Ensure these entries exist:

```gitignore
# Environment variables
.env
.env.local
.env.*.local

# Database
*.db
*.sqlite
```

---

## Task 1.3: Drizzle Configuration

### Create `drizzle.config.ts`

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // Path to schema file(s)
  schema: "./db/schema.ts",

  // Output directory for migrations
  out: "./drizzle",

  // Database dialect
  dialect: "postgresql",

  // Database connection
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },

  // Generate verbose output
  verbose: true,

  // Strict mode for type checking
  strict: true,
});
```

### Add npm scripts to `package.json`

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "db:migrate": "drizzle-kit migrate"
  }
}
```

---

## Task 1.4: Database Connection

### Create `db/index.ts`

```typescript
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Connection string from environment
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// Create postgres client
// For serverless environments (Vercel, etc.), use connection pooling
const client = postgres(connectionString, {
  // Recommended settings for serverless
  max: 10,                    // Maximum connections in pool
  idle_timeout: 20,           // Close idle connections after 20 seconds
  connect_timeout: 10,        // Connection timeout in seconds
});

// Create drizzle instance with schema
export const db = drizzle(client, { schema });

// Export schema for convenience
export { schema };

// Type helper for transactions
export type Database = typeof db;
```

### Alternative: Neon Serverless (if using Neon)

If deploying to Vercel with Neon, use the serverless driver:

```bash
npm install @neondatabase/serverless
```

```typescript
// db/index.ts (Neon version)
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const sql = neon(connectionString);
export const db = drizzle(sql, { schema });

export { schema };
export type Database = typeof db;
```

---

## Task 1.5: TypeScript Path Configuration

### Verify `tsconfig.json`

Ensure path aliases are configured:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## Directory Structure After Setup

```
C:\tutorial\subagents\
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── db/
│   ├── index.ts          # NEW: Database connection
│   └── schema.ts         # NEW: Database schema (Phase 2)
├── drizzle/              # NEW: Generated migrations
├── drizzle.config.ts     # NEW: Drizzle configuration
├── .env.local            # NEW: Environment variables
├── .env.example          # NEW: Example env file
├── package.json          # MODIFIED: New dependencies
└── tsconfig.json         # Existing (verify paths)
```

---

## Verification Checklist

- [ ] All dependencies installed without errors
- [ ] `.env.local` created with valid DATABASE_URL
- [ ] `.env.local` created with BETTER_AUTH_SECRET (32+ chars)
- [ ] `drizzle.config.ts` created
- [ ] `db/index.ts` created
- [ ] TypeScript compiles without errors: `npx tsc --noEmit`
- [ ] Database connection works: test with `npm run db:studio`

---

## Common Issues & Solutions

### Issue: "DATABASE_URL is not set"
**Solution**: Ensure `.env.local` exists and contains DATABASE_URL. Restart the dev server after adding env vars.

### Issue: PostgreSQL connection refused
**Solution**:
1. Ensure PostgreSQL is running locally
2. Check the port (default 5432)
3. Verify username/password in connection string

### Issue: SSL required for connection
**Solution**: Add `?sslmode=require` to DATABASE_URL for cloud databases:
```
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
```

### Issue: "Module not found: postgres"
**Solution**: Run `npm install` again. If persists, delete `node_modules` and `package-lock.json`, then reinstall.
