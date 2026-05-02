/*
  This migration fixes uid column type.
  Previous migration created uid as INTEGER, which cannot store long UIDs like 50000000111.
*/

-- Drop unique index first (required for some MySQL versions when changing column type)
DROP INDEX `User_uid_key` ON `user`;

-- Alter uid to varchar so it can store long numeric strings safely
ALTER TABLE `user` MODIFY `uid` VARCHAR(32) NULL;

-- Recreate unique index
CREATE UNIQUE INDEX `User_uid_key` ON `user`(`uid`);
