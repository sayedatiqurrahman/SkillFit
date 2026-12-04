-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(40) NULL,
    `location` VARCHAR(191) NULL,
    `bio` VARCHAR(500) NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'user',
    `timeCredits` DOUBLE NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- CreateTable
CREATE TABLE `categories` (
    `id` VARCHAR(30) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `nameEn` VARCHAR(191) NOT NULL,
    `nameBn` VARCHAR(191) NOT NULL,
    `descEn` TEXT NULL,
    `descBn` TEXT NULL,
    `icon` VARCHAR(100) NULL,
    `color` VARCHAR(100) NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `categories_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `jobs` (
    `id` VARCHAR(30) NOT NULL,
    `title` VARCHAR(140) NOT NULL,
    `titleBn` VARCHAR(200) NULL,
    `description` TEXT NOT NULL,
    `descriptionBn` TEXT NULL,
    `category` VARCHAR(100) NOT NULL,
    `type` VARCHAR(30) NOT NULL DEFAULT 'Quick Job',
    `location` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `budgetMin` DOUBLE NULL,
    `budgetMax` DOUBLE NULL,
    `tag` VARCHAR(30) NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'open',
    `postedById` VARCHAR(30) NOT NULL,
    `hiredUserId` VARCHAR(30) NULL,
    `applicationsCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `jobs_category_idx`(`category`),
    INDEX `jobs_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `jobs_postedById_idx`(`postedById`),
    INDEX `jobs_hiredUserId_idx`(`hiredUserId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `applications` (
    `id` VARCHAR(30) NOT NULL,
    `jobId` VARCHAR(30) NOT NULL,
    `applicantId` VARCHAR(30) NOT NULL,
    `message` VARCHAR(1000) NULL,
    `proposedPrice` DOUBLE NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `applications_applicantId_idx`(`applicantId`),
    UNIQUE INDEX `applications_jobId_applicantId_key`(`jobId`, `applicantId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_offers` (
    `id` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `titleBn` VARCHAR(160) NULL,
    `description` TEXT NULL,
    `location` VARCHAR(191) NULL,
    `creditsPerHour` DOUBLE NOT NULL DEFAULT 1,
    `ratingAvg` DOUBLE NOT NULL DEFAULT 0,
    `ratingCount` INTEGER NOT NULL DEFAULT 0,
    `sessionsCompleted` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `skill_offers_userId_idx`(`userId`),
    INDEX `skill_offers_category_idx`(`category`),
    INDEX `skill_offers_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `session_requests` (
    `id` VARCHAR(30) NOT NULL,
    `offerId` VARCHAR(30) NOT NULL,
    `learnerId` VARCHAR(30) NOT NULL,
    `teacherId` VARCHAR(30) NOT NULL,
    `message` VARCHAR(1000) NULL,
    `hours` DOUBLE NOT NULL DEFAULT 1,
    `credits` DOUBLE NOT NULL DEFAULT 0,
    `scheduledAt` DATETIME(3) NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `session_requests_learnerId_idx`(`learnerId`),
    INDEX `session_requests_teacherId_idx`(`teacherId`),
    INDEX `session_requests_status_idx`(`status`),
    INDEX `session_requests_offerId_idx`(`offerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id` VARCHAR(30) NOT NULL,
    `reviewerId` VARCHAR(30) NOT NULL,
    `revieweeId` VARCHAR(30) NOT NULL,
    `targetType` VARCHAR(20) NOT NULL,
    `sessionId` VARCHAR(30) NULL,
    `jobId` VARCHAR(30) NULL,
    `offerId` VARCHAR(30) NULL,
    `rating` INTEGER NOT NULL,
    `comment` VARCHAR(1000) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `reviews_revieweeId_idx`(`revieweeId`),
    INDEX `reviews_offerId_idx`(`offerId`),
    INDEX `reviews_jobId_idx`(`jobId`),
    INDEX `reviews_sessionId_idx`(`sessionId`),
    UNIQUE INDEX `reviews_reviewerId_sessionId_key`(`reviewerId`, `sessionId`),
    UNIQUE INDEX `reviews_reviewerId_jobId_key`(`reviewerId`, `jobId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `credit_transactions` (
    `id` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `amount` DOUBLE NOT NULL,
    `type` VARCHAR(30) NOT NULL,
    `reason` VARCHAR(191) NULL,
    `sessionId` VARCHAR(30) NULL,
    `balanceAfter` DOUBLE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `credit_transactions_userId_createdAt_idx`(`userId`, `createdAt`),
    INDEX `credit_transactions_sessionId_idx`(`sessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
