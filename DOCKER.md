# Docker Setup Guide for Kanban Todo App

This guide explains how to set up and manage the PostgreSQL database using Docker for local development.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)
- Node.js and npm installed

## Quick Start

### 1. Start the PostgreSQL Database

```bash
docker-compose up -d
```

This command will:
- Download the PostgreSQL 16 Alpine image (if not already present)
- Create a Docker container named `kanban-postgres`
- Start PostgreSQL on port 5432
- Create a persistent volume for database data
- Set up the database with credentials from docker-compose.yml

The `-d` flag runs the container in detached mode (background).

### 2. Verify the Database is Running

```bash
docker-compose ps
```

You should see output showing the `kanban-postgres` container with status "Up" and healthy.

Alternatively, check the health status:

```bash
docker-compose ps postgres
```

### 3. View Database Logs

To monitor the PostgreSQL logs in real-time:

```bash
docker-compose logs -f postgres
```

Press `Ctrl+C` to stop following logs.

To view the last 100 lines of logs:

```bash
docker-compose logs --tail=100 postgres
```

### 4. Set Up Environment Variables

Copy the development environment file:

```bash
# On Windows (PowerShell)
Copy-Item .env.development .env.local

# On macOS/Linux
cp .env.development .env.local
```

The `.env.local` file is already configured to connect to the Docker PostgreSQL instance.

### 5. Run Database Migrations

After the database is running, initialize the database schema:

```bash
npm run db:push
```

This command will create all necessary tables and schemas in your PostgreSQL database.

### 6. Start the Development Server

```bash
npm run dev
```

Your application should now be running at http://localhost:3000 with a fully functional PostgreSQL database.

## Common Docker Commands

### Stop the Database

```bash
docker-compose stop
```

This stops the container but preserves all data.

### Start the Database Again

```bash
docker-compose start
```

### Stop and Remove Containers

```bash
docker-compose down
```

**Warning:** This removes the container but preserves the data volume.

### Stop and Remove Everything (Including Data)

```bash
docker-compose down -v
```

**⚠️ DANGER:** This will delete all database data. Only use this if you want to start fresh.

### Restart the Database

```bash
docker-compose restart postgres
```

### View Container Status

```bash
docker-compose ps
```

### Execute Commands Inside the Container

Access the PostgreSQL CLI:

```bash
docker-compose exec postgres psql -U kanban -d kanban_db
```

Once inside, you can run SQL commands:
```sql
-- List all tables
\dt

-- Describe a table
\d table_name

-- Run a query
SELECT * FROM users LIMIT 5;

-- Exit
\q
```

## Database Connection Details

When the Docker container is running, the database is accessible at:

- **Host:** localhost
- **Port:** 5432
- **Database:** kanban_db
- **Username:** kanban
- **Password:** kanban_password
- **Connection String:** `postgresql://kanban:kanban_password@localhost:5432/kanban_db`

## Troubleshooting

### Port 5432 Already in Use

If you have PostgreSQL already installed locally, it may be using port 5432. You can either:

1. Stop your local PostgreSQL service
2. Change the port in `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"  # Maps host port 5433 to container port 5432
   ```
   Then update your `DATABASE_URL` to use port 5433.

### Container Won't Start

Check the logs for errors:

```bash
docker-compose logs postgres
```

### Database Connection Refused

1. Verify the container is running: `docker-compose ps`
2. Check if the health check is passing (should show "healthy")
3. Wait 10-15 seconds after starting for the database to fully initialize
4. Verify your `.env.local` has the correct `DATABASE_URL`

### Reset Everything

To completely reset the database:

```bash
# Stop and remove everything
docker-compose down -v

# Start fresh
docker-compose up -d

# Wait for the database to be ready
docker-compose ps

# Re-run migrations
npm run db:push
```

## Data Persistence

Database data is stored in a Docker volume named `postgres_data`. This means:

- Data persists between container restarts
- Data persists even if you run `docker-compose down`
- Data is only deleted if you run `docker-compose down -v`

To view volume information:

```bash
docker volume ls
docker volume inspect subagents_postgres_data
```

## Backup and Restore

### Create a Backup

```bash
docker-compose exec postgres pg_dump -U kanban kanban_db > backup.sql
```

### Restore from Backup

```bash
docker-compose exec -T postgres psql -U kanban -d kanban_db < backup.sql
```

## Production Considerations

**Important:** This Docker setup is designed for local development only.

For production, use a managed PostgreSQL service:
- **Neon** (https://neon.tech) - Serverless PostgreSQL
- **Supabase** (https://supabase.com) - PostgreSQL with built-in auth
- **Railway** (https://railway.app) - Simple deployment platform
- **Vercel Postgres** (https://vercel.com/storage/postgres) - Integrated with Vercel
- **AWS RDS** - Amazon's managed database service
- **Google Cloud SQL** - Google's managed database service

These services provide:
- Automatic backups
- High availability
- Better security
- Scalability
- Monitoring and alerts

## Next Steps

After setting up Docker:

1. Run the application: `npm run dev`
2. Create a test account at http://localhost:3000
3. Start building your Kanban boards!

For more information about the application, see the main README.md file.
