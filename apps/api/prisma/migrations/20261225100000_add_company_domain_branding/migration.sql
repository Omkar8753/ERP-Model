CREATE TYPE "DomainType" AS ENUM ('BANKING', 'RETAIL', 'QUICK_COMMERCE_QC', 'LOGISTICS');

ALTER TABLE "Company"
ADD COLUMN "domainType" "DomainType" NOT NULL DEFAULT 'RETAIL',
ADD COLUMN "logoUrl" TEXT,
ADD COLUMN "primaryColor" TEXT NOT NULL DEFAULT '#1f4ed8',
ADD COLUMN "secondaryColor" TEXT NOT NULL DEFAULT '#172a3f',
ADD COLUMN "accentColor" TEXT NOT NULL DEFAULT '#d7a15c',
ADD COLUMN "portalTitle" TEXT NOT NULL DEFAULT 'ERP Workspace',
ADD COLUMN "tagline" TEXT;

UPDATE "Company"
SET
  "domainType" = 'BANKING',
  "logoUrl" = '/brands/ICICI-Logo.png',
  "primaryColor" = '#ea7122',
  "secondaryColor" = '#a72d2a',
  "accentColor" = '#e35205',
  "portalTitle" = 'ICICI Bank Employee Portal',
  "tagline" = 'ICICI Bank Employee Portal'
WHERE "slug" = 'icici-bank';

UPDATE "Company"
SET
  "domainType" = 'RETAIL',
  "logoUrl" = '/brands/Reliance-Retail-Logo.png',
  "primaryColor" = '#df1e32',
  "secondaryColor" = '#03339f',
  "accentColor" = '#03339f',
  "portalTitle" = 'Reliance Retail Employee Portal',
  "tagline" = 'Retail operations · Team workspace'
WHERE "slug" = 'reliance-retail';

UPDATE "Company"
SET
  "domainType" = 'QUICK_COMMERCE_QC',
  "logoUrl" = '/brands/Blinkit-Logo.png',
  "primaryColor" = '#2b8a15',
  "secondaryColor" = '#1e1f1e',
  "accentColor" = '#f7cb46',
  "portalTitle" = 'Blinkit Operations',
  "tagline" = 'Rapid delivery · Team workspace'
WHERE "slug" = 'blinkit';

UPDATE "Company"
SET
  "domainType" = 'LOGISTICS',
  "logoUrl" = '/brands/Xpress-Bees-Logo.png',
  "primaryColor" = '#f16628',
  "secondaryColor" = '#1e1f1e',
  "accentColor" = '#f16628',
  "portalTitle" = 'Xpressbees Employee Portal',
  "tagline" = 'Logistics hub · Team workspace'
WHERE "slug" = 'xpressbees';
