-- Prisma scalar lists are required in the schema, so enforce that in PostgreSQL too.
UPDATE "Expense"
SET "tags" = ARRAY[]::TEXT[]
WHERE "tags" IS NULL;

ALTER TABLE "Expense"
ALTER COLUMN "tags" SET NOT NULL;
