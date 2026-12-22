ALTER TABLE "Company" ADD COLUMN "slug" TEXT;

WITH normalized AS (
  SELECT
    "id",
    COALESCE(
      NULLIF(trim(BOTH '-' FROM regexp_replace(lower(btrim("name")), '[^a-z0-9]+', '-', 'g')), ''),
      'company'
    ) AS "baseSlug"
  FROM "Company"
), ranked AS (
  SELECT
    "id",
    "baseSlug",
    count(*) OVER (PARTITION BY "baseSlug") AS "nameCount"
  FROM normalized
)
UPDATE "Company" AS company
SET "slug" = CASE
  WHEN ranked."nameCount" > 1
    THEN ranked."baseSlug" || '-' || left(replace(company."id"::text, '-', ''), 8)
  ELSE ranked."baseSlug"
END
FROM ranked
WHERE ranked."id" = company."id";

ALTER TABLE "Company" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");
