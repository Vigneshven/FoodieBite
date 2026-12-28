/*
  Warnings:

  - A unique constraint covering the columns `[customerId,restaurantId]` on the table `carts` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `restaurantId` to the `carts` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `carts` DROP FOREIGN KEY `carts_customerId_fkey`;

-- DropIndex
DROP INDEX `carts_customerId_key` ON `carts`;

-- AlterTable
ALTER TABLE `carts` ADD COLUMN `restaurantId` INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX `carts_restaurantId_idx` ON `carts`(`restaurantId`);

-- CreateIndex
CREATE UNIQUE INDEX `carts_customerId_restaurantId_key` ON `carts`(`customerId`, `restaurantId`);

-- AddForeignKey
ALTER TABLE `carts` ADD CONSTRAINT `carts_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `carts` ADD CONSTRAINT `carts_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;