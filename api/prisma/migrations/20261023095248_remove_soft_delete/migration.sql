/*
  Warnings:

  - You are about to drop the column `deletedAt` on the `categories` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `locations` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `product_variants` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `warehouses` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "product_variants_tenantId_productId_isActive_deletedAt_idx";

-- DropIndex
DROP INDEX "products_tenantId_isActive_deletedAt_idx";

-- DropIndex
DROP INDEX "warehouses_tenantId_isActive_deletedAt_idx";

-- AlterTable
ALTER TABLE "categories" DROP COLUMN "deletedAt";

-- AlterTable
ALTER TABLE "locations" DROP COLUMN "deletedAt";

-- AlterTable
ALTER TABLE "product_variants" DROP COLUMN "deletedAt";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "deletedAt";

-- AlterTable
ALTER TABLE "warehouses" DROP COLUMN "deletedAt";

-- CreateIndex
CREATE INDEX "product_variants_tenantId_productId_isActive_idx" ON "product_variants"("tenantId", "productId", "isActive");

-- CreateIndex
CREATE INDEX "products_tenantId_isActive_idx" ON "products"("tenantId", "isActive");

-- CreateIndex
CREATE INDEX "warehouses_tenantId_isActive_idx" ON "warehouses"("tenantId", "isActive");
