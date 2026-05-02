/*
  Warnings:

  - You are about to alter the column `uid` on the `user` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `VarChar(32)`.

*/
-- AlterTable
ALTER TABLE `user` MODIFY `uid` VARCHAR(32) NULL;
