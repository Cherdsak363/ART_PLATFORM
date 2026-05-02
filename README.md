เว็บไซต์จ้างงานและขายงานศิลปะ# Arthire Project

## Database Setup
1. Create a MySQL database named `arthire`.
2. Run the following SQL to create tables:

```sql
-- 1. Create Database
CREATE DATABASE IF NOT EXISTS arthire CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arthire;

-- 2. Create Table: user
CREATE TABLE `user` (
    `id` VARCHAR(191) NOT NULL,
    `uid` INTEGER UNIQUE,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191),
    `firstName` VARCHAR(191),
    `lastName` VARCHAR(191),
    `phone` VARCHAR(191),
    `address` TEXT,
    `avatarPath` VARCHAR(191),
    `bannerPath` VARCHAR(191),
    `socialLinks` LONGTEXT,
    `status` ENUM('ONLINE', 'AWAY', 'BUSY') NOT NULL DEFAULT 'ONLINE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ... (rest of the tables)
```
