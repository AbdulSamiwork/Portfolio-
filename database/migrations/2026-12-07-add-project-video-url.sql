-- Safe, repeatable schema change for project video support.
-- Select the live portfolio database before running this file.
-- Adds one nullable column only; existing project rows and values are untouched.

SET @project_video_column_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'portfolio_projects'
    AND COLUMN_NAME = 'video_url'
);

SET @project_video_migration_sql := IF(
  @project_video_column_exists = 0,
  'ALTER TABLE `portfolio_projects` ADD COLUMN `video_url` VARCHAR(2048) NULL DEFAULT NULL AFTER `image`',
  'SELECT ''portfolio_projects.video_url already exists; no schema change made'' AS migration_status'
);

PREPARE project_video_migration FROM @project_video_migration_sql;
EXECUTE project_video_migration;
DEALLOCATE PREPARE project_video_migration;

-- Verify the resulting column definition.
SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'portfolio_projects'
  AND COLUMN_NAME = 'video_url';
