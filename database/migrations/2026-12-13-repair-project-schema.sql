-- Repeatable shared-host migration for the current project API.
-- Does not access INFORMATION_SCHEMA. Duplicate-column errors are caught and
-- skipped, so only absent project columns are added and existing rows survive.
-- Run this whole file in phpMyAdmin with the portfolio database selected.

DROP PROCEDURE IF EXISTS `portfolio_add_missing_project_columns`;

DELIMITER $$
CREATE PROCEDURE `portfolio_add_missing_project_columns`()
BEGIN
  DECLARE CONTINUE HANDLER FOR 1060 BEGIN END;

  ALTER TABLE `portfolio_projects` ADD COLUMN `video_url` VARCHAR(2048) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `video_captions_url` VARCHAR(2048) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `gallery_images_json` TEXT NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `architecture_json` TEXT NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `role_description` TEXT NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `challenge` TEXT NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `outcome` TEXT NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_url` VARCHAR(2048) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `show_demo` TINYINT(1) NOT NULL DEFAULT 0;
  ALTER TABLE `portfolio_projects` ADD COLUMN `is_in_progress` TINYINT(1) NOT NULL DEFAULT 0;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_type` VARCHAR(32) NOT NULL DEFAULT 'none';
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_button_label` VARCHAR(100) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_platform` VARCHAR(60) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_file_format` VARCHAR(40) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_version` VARCHAR(60) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_file_size` VARCHAR(60) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_source` VARCHAR(2048) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `demo_dependencies` VARCHAR(1000) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `installation_guide_title` VARCHAR(160) NULL DEFAULT NULL;
  ALTER TABLE `portfolio_projects` ADD COLUMN `installation_guide_content` LONGTEXT NULL DEFAULT NULL;
END$$
DELIMITER ;

CALL `portfolio_add_missing_project_columns`();
DROP PROCEDURE `portfolio_add_missing_project_columns`;

SHOW COLUMNS FROM `portfolio_projects`;
