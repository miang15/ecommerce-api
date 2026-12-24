# Prisma Migrations – Baseline Existing Database

## 1. Check migration status

```bash
yarn prisma migrate status
```

Checks whether Prisma is tracking migrations for the database.

## 2. Generate SQL from the existing Prisma schema

```bash
yarn prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script
```

- `--from-empty`: Treats the starting database as empty.
- `--to-schema`: Uses our current Prisma schema as the target.
- `--script`: Generates SQL instead of executing it.

This command only generates SQL. It does not modify the database.

## 3. Create the baseline migration directory

```bash
mkdir -p prisma/migrations/00000000000000_baseline
```

Creates a folder to store our initial migration.

## 4. Save generated SQL into migration.sql

```bash
yarn prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/00000000000000_baseline/migration.sql
```

The `>` operator redirects the generated SQL into the migration file.

## 5. Mark the baseline migration as already applied

```bash
yarn prisma migrate resolve --applied 00000000000000_baseline
```

Tells Prisma that this migration has already been applied to the existing database.

**Important:** This command records the migration; it does not execute the SQL.

## 6. Verify migration status

```bash
yarn prisma migrate status
```

Expected result:

```text
1 migration found in prisma/migrations
Database schema is up to date!
```

---

## Important concepts

- `db pull`: Reads an existing database and updates `schema.prisma`.
- `migrate diff`: Compares schemas and generates SQL differences.
- `migrate resolve --applied`: Marks a migration as already applied.
- `migrate dev`: Creates and applies new migrations during development.
- `migrate deploy`: Applies pending migrations in production.
- `migrate status`: Checks migration status.

## Future schema changes

When we modify `schema.prisma`, we can create a new migration:

```bash
yarn prisma migrate dev --name add_product_field
```

Prisma generates a new migration SQL file and applies it to the development database.

**Warning:** Never use the baseline procedure to overwrite or recreate an existing database casually. Baseline is specifically for adopting an existing database into Prisma Migrate.
