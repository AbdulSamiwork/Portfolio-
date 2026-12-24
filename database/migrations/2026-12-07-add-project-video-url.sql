-- Run once in the selected portfolio database.
-- This avoids INFORMATION_SCHEMA and PREPARE, which shared hosts may restrict.
-- If phpMyAdmin reports a duplicate video_url column, it already exists; skip it.
ALTER TABLE `portfolio_projects`
  ADD COLUMN `video_url` VARCHAR(2048) NULL DEFAULT NULL AFTER `image`;
