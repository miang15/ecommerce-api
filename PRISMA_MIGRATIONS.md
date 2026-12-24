# Prisma Migrations

## 1. Migration concept

Migrations track database structure changes over time.

- `schema.prisma`: Desired database structure.
- `migration.sql`: SQL instructions for structural changes.
- `_prisma_migrations`: Tracks applied migrations.

## 2. Baseline – Existing database

Use baselining when adopting an existing database into Prisma Migrate.

**Step 1: Generate SQL from the existing Prisma schema**

```bash
./node_modules/.bin/prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script
```

Generates SQL representing the database structure, without executing it.

**Step 2: Create baseline directory**

```bash
mkdir -p prisma/migrations/00000000000000_baseline
```

**Step 3: Save generated SQL into migration.sql**

```bash
./node_modules/.bin/prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/00000000000000_baseline/migration.sql
```

The `>` operator saves the generated SQL into the migration file.

**Step 4: Mark baseline as already applied**

```bash
yarn prisma migrate resolve --applied 00000000000000_baseline
```

Tells Prisma that this database structure already exists. It does not execute the migration SQL.

**Step 5: Verify**

```bash
yarn prisma migrate status
```

Expected: Database schema is up to date.

**Note:** This is a one-time setup for an existing database. Preserve any database constraints that aren't represented in `schema.prisma` when preparing the baseline.

## 3. Normal migration – Future changes

Whenever we change `schema.prisma`:

1. Update the Prisma model.
2. Generate and apply a migration.
3. Prisma creates a new migration SQL file.
4. Prisma applies the change and updates migration history.

Example:

```bash
yarn prisma migrate dev --name add_product_brand
```

## 4. Important commands

| Command                                      | Purpose                                |
| -------------------------------------------- | -------------------------------------- |
| `yarn prisma migrate status`                 | Check migration status                 |
| `yarn prisma migrate dev --name change_name` | Create and apply development migration |
| `yarn prisma migrate deploy`                 | Apply pending migrations in production |
| `yarn prisma db pull`                        | Introspect existing database           |
| `yarn prisma generate`                       | Generate Prisma Client                 |

## 5. Important rules

- Never casually edit an applied migration.
- Create a new migration for every future schema change.
- Never use `migrate reset` on a database containing important data.
- Keep migration files committed to Git so other environments can reproduce the database structure.

**Remember:** Schema = desired structure, Migration = SQL changes, Migration history = record of applied changes.
