import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import path from "path";

// Load environment variables from .env.local first, then .env.development
config({ path: path.resolve(process.cwd(), ".env.local") });
config({ path: path.resolve(process.cwd(), ".env.development") });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

export default defineConfig({
  // Path to schema file(s)
  schema: "./db/schema.ts",

  // Output directory for migrations
  out: "./drizzle",

  // Database dialect
  dialect: "postgresql",

  // Database connection
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },

  // Generate verbose output
  verbose: true,

  // Strict mode for type checking
  strict: true,
});
