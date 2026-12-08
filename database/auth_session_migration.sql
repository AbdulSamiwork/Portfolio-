-- Apply once to the existing production database after taking a database backup.
-- This invalidates all old bearer tokens; admin users and portfolio content remain intact.
ALTER TABLE users ADD COLUMN auth_token_expires_at DATETIME DEFAULT NULL AFTER auth_token;
UPDATE users SET auth_token = NULL, auth_token_expires_at = NULL;
