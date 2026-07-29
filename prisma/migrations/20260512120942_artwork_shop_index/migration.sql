-- AlterTable
ALTER TABLE `artwork` ADD COLUMN `featureUsesCredit` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `featureCredits` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `ArtistPlanOrder` (
    `id` VARCHAR(191) NOT NULL,
    `orderNumber` VARCHAR(50) NOT NULL,
    `planId` VARCHAR(32) NOT NULL,
    `planLabel` VARCHAR(120) NOT NULL,
    `featureSlots` INTEGER NOT NULL,
    `includesVerification` BOOLEAN NOT NULL DEFAULT false,
    `amountMmK` INTEGER NOT NULL,
    `status` ENUM('PENDING_PAYMENT', 'PAYMENT_REVIEW', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING_PAYMENT',
    `paymentScreenshotUrl` VARCHAR(1000) NULL,
    `paymentReference` VARCHAR(255) NULL,
    `adminNote` TEXT NULL,
    `confirmedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `ArtistPlanOrder_orderNumber_key`(`orderNumber`),
    INDEX `ArtistPlanOrder_userId_idx`(`userId`),
    INDEX `ArtistPlanOrder_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Artwork_status_category_createdAt_idx` ON `Artwork`(`status`, `category`, `createdAt`);

-- AddForeignKey
ALTER TABLE `ArtistPlanOrder` ADD CONSTRAINT `ArtistPlanOrder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
