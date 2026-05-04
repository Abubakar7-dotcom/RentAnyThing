-- AlterEnum
ALTER TYPE "rental_status" ADD VALUE 'APPROVED';

-- AlterTable
ALTER TABLE "audit_logs" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "deposit_transactions" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "listing_images" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "listings" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "notifications" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "payments" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "questions" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "recently_viewed" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "rentals" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "reviews" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "wishlist" ALTER COLUMN "id" DROP DEFAULT;

-- RenameIndex
ALTER INDEX "rentals_dates_idx" RENAME TO "rentals_start_date_end_date_idx";
