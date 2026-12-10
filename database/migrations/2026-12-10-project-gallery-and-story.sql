-- Safe, repeatable migration for optional project gallery and case-study fields.
-- Select the portfolio database before running. Existing project rows are untouched.

SET @gallery_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'gallery_images_json');
SET @migration_sql := IF(@gallery_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `gallery_images_json` TEXT NULL DEFAULT NULL', 'SELECT ''gallery_images_json already exists'' AS migration_status');
PREPARE project_gallery_migration FROM @migration_sql;
EXECUTE project_gallery_migration;
DEALLOCATE PREPARE project_gallery_migration;

SET @captions_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'video_captions_url');
SET @migration_sql := IF(@captions_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `video_captions_url` VARCHAR(2048) NULL DEFAULT NULL', 'SELECT ''video_captions_url already exists'' AS migration_status');
PREPARE project_captions_migration FROM @migration_sql;
EXECUTE project_captions_migration;
DEALLOCATE PREPARE project_captions_migration;

SET @architecture_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'architecture_json');
SET @migration_sql := IF(@architecture_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `architecture_json` TEXT NULL DEFAULT NULL', 'SELECT ''architecture_json already exists'' AS migration_status');
PREPARE project_architecture_migration FROM @migration_sql;
EXECUTE project_architecture_migration;
DEALLOCATE PREPARE project_architecture_migration;

SET @role_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'role_description');
SET @migration_sql := IF(@role_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `role_description` TEXT NULL DEFAULT NULL', 'SELECT ''role_description already exists'' AS migration_status');
PREPARE project_role_migration FROM @migration_sql;
EXECUTE project_role_migration;
DEALLOCATE PREPARE project_role_migration;

SET @challenge_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'challenge');
SET @migration_sql := IF(@challenge_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `challenge` TEXT NULL DEFAULT NULL', 'SELECT ''challenge already exists'' AS migration_status');
PREPARE project_challenge_migration FROM @migration_sql;
EXECUTE project_challenge_migration;
DEALLOCATE PREPARE project_challenge_migration;

SET @outcome_column_exists := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'portfolio_projects' AND COLUMN_NAME = 'outcome');
SET @migration_sql := IF(@outcome_column_exists = 0, 'ALTER TABLE `portfolio_projects` ADD COLUMN `outcome` TEXT NULL DEFAULT NULL', 'SELECT ''outcome already exists'' AS migration_status');
PREPARE project_outcome_migration FROM @migration_sql;
EXECUTE project_outcome_migration;
DEALLOCATE PREPARE project_outcome_migration;

-- Verify all added fields.
SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'portfolio_projects'
  AND COLUMN_NAME IN ('gallery_images_json', 'video_captions_url', 'architecture_json', 'role_description', 'challenge', 'outcome')
ORDER BY COLUMN_NAME;
