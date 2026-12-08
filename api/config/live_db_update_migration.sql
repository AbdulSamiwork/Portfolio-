-- ==============================================================================
-- ABDUL SAMI PORTFOLIO - LIVE DATABASE MIGRATION SCRIPT
-- Use this file to update your EXISTING LIVE database without deleting existing data.
-- Run this in phpMyAdmin -> Select your Database -> Go to SQL tab -> Paste & Execute.
-- ==============================================================================

-- 1. PORTFOLIO PROJECTS: Add Live Demo URL, Show Demo Toggle, and In Progress Status
ALTER TABLE `portfolio_projects` 
  ADD COLUMN IF NOT EXISTS `demo_url` VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `show_demo` TINYINT(1) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `is_in_progress` TINYINT(1) DEFAULT 0;

ALTER TABLE `portfolio_projects`
  ADD COLUMN IF NOT EXISTS `demo_type` VARCHAR(32) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_button_label` VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_platform` VARCHAR(60) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_file_format` VARCHAR(40) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_version` VARCHAR(60) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_file_size` VARCHAR(60) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_source` VARCHAR(2048) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `demo_dependencies` VARCHAR(1000) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `installation_guide_title` VARCHAR(160) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `installation_guide_content` LONGTEXT DEFAULT NULL;

UPDATE `portfolio_projects`
SET `demo_type` = CASE WHEN `show_demo` = 1 AND COALESCE(`demo_url`, '') <> '' THEN 'live' ELSE 'none' END
WHERE `demo_type` IS NULL OR `demo_type` = '';

ALTER TABLE `portfolio_projects`
  MODIFY COLUMN `demo_type` VARCHAR(32) NOT NULL DEFAULT 'none';

ALTER TABLE `portfolio_projects` MODIFY COLUMN `demo_url` VARCHAR(2048) DEFAULT NULL;

-- 2. PORTFOLIO ABOUT: Add Philosophy, Education Stats, and Experience Metrics
ALTER TABLE `portfolio_about`
  ADD COLUMN IF NOT EXISTS `philosophy` VARCHAR(255) DEFAULT 'Bridging software engineering precision with data-driven predictive modeling.',
  ADD COLUMN IF NOT EXISTS `degree` VARCHAR(150) DEFAULT 'B.S. Information Technology',
  ADD COLUMN IF NOT EXISTS `institution` VARCHAR(150) DEFAULT 'University of the Punjab',
  ADD COLUMN IF NOT EXISTS `years_exp` VARCHAR(50) DEFAULT '2+',
  ADD COLUMN IF NOT EXISTS `projects_completed` VARCHAR(50) DEFAULT '15+',
  ADD COLUMN IF NOT EXISTS `tech_mastered` VARCHAR(50) DEFAULT '20+',
  ADD COLUMN IF NOT EXISTS `highlights_json` TEXT DEFAULT NULL;

-- Seed default about highlights if NULL
UPDATE `portfolio_about`
SET 
  `philosophy` = IFNULL(`philosophy`, 'Bridging software engineering precision with data-driven predictive modeling.'),
  `degree` = IFNULL(`degree`, 'B.S. Information Technology'),
  `institution` = IFNULL(`institution`, 'University of the Punjab'),
  `years_exp` = IFNULL(`years_exp`, '2+'),
  `projects_completed` = IFNULL(`projects_completed`, '15+'),
  `tech_mastered` = IFNULL(`tech_mastered`, '20+'),
  `highlights_json` = IFNULL(`highlights_json`, '[
    {"title": "Decoupled Architecture", "desc": "Designing cleanly decoupled React frontends backed by custom, secure Core PHP and Node.js RESTful API endpoints."},
    {"title": "Mathematical AI Foundations", "desc": "Deriving custom loss functions, aligning tensor and matrix dimensions, and building deep multi-layer neural networks."},
    {"title": "End-to-End Execution", "desc": "From relational schema design in MySQL to cloud deployment and continuous monitoring across modern hosting stacks."}
  ]')
WHERE `id` = 1;


-- 3. PORTFOLIO HERO: Ensure Resume & CTA Link Fields Exist
ALTER TABLE `portfolio_hero`
  ADD COLUMN IF NOT EXISTS `resume_url` VARCHAR(500) DEFAULT '/resume_abdul_sami.pdf',
  ADD COLUMN IF NOT EXISTS `primary_cta_text` VARCHAR(100) DEFAULT 'Explore Work',
  ADD COLUMN IF NOT EXISTS `primary_cta_link` VARCHAR(255) DEFAULT '#projects',
  ADD COLUMN IF NOT EXISTS `secondary_cta_text` VARCHAR(100) DEFAULT 'Get In Touch',
  ADD COLUMN IF NOT EXISTS `secondary_cta_link` VARCHAR(255) DEFAULT '#contact';


-- 4. PORTFOLIO EXPERIENCES: Add Domain and Category
ALTER TABLE `portfolio_experiences`
  ADD COLUMN IF NOT EXISTS `domain` VARCHAR(100) NOT NULL DEFAULT 'Full-Stack Web',
  ADD COLUMN IF NOT EXISTS `category` VARCHAR(50) NOT NULL DEFAULT 'web';


-- 5. PORTFOLIO CERTIFICATIONS: Add Category Column
ALTER TABLE `portfolio_certifications`
  ADD COLUMN IF NOT EXISTS `category` VARCHAR(50) DEFAULT 'web';


-- 6. PORTFOLIO TESTIMONIALS: Create Table if it does not exist
CREATE TABLE IF NOT EXISTS `portfolio_testimonials` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(150) NOT NULL,
  `company` VARCHAR(150) NOT NULL,
  `avatar` VARCHAR(255) NOT NULL,
  `rating` INT DEFAULT 5,
  `content` TEXT NOT NULL,
  `date` VARCHAR(50) DEFAULT NULL,
  `verified` TINYINT(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `portfolio_testimonials`
  ADD COLUMN IF NOT EXISTS `verified` TINYINT(1) DEFAULT 0;

-- Keep all testimonial text, but require manual review before any are shown publicly.
UPDATE `portfolio_testimonials` SET `verified` = 0;

-- 7. MESSAGES TABLE (Contact Form Submissions)
CREATE TABLE IF NOT EXISTS `portfolio_messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `is_read` TINYINT(1) DEFAULT 0,
  `is_starred` TINYINT(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 8. CLOUDINARY CDN: Widen URL columns to support long Cloudinary secure_url values
ALTER TABLE `portfolio_hero` MODIFY `profile_image` VARCHAR(1000) NOT NULL;
ALTER TABLE `portfolio_hero` MODIFY `resume_url` VARCHAR(1000) DEFAULT '/resume_abdul_sami.pdf';
ALTER TABLE `portfolio_projects` MODIFY `image` VARCHAR(1000) NOT NULL;
ALTER TABLE `portfolio_projects` ADD COLUMN IF NOT EXISTS `video_url` VARCHAR(2048) DEFAULT NULL;
ALTER TABLE `portfolio_testimonials` MODIFY `avatar` VARCHAR(1000) NOT NULL;

-- 9. Fix existing project image: Replace localhost URL with Cloudinary CDN URL
UPDATE `portfolio_projects`
SET `image` = 'https://res.cloudinary.com/topin8es/image/upload/v1791374793/zna9bwh0wwfwcfhylktj.png'
WHERE `id` = 1 AND `image` LIKE '%localhost%';
