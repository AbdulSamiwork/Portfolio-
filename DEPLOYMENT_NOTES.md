# Deployment notes

## Before deploying

1. Take a database backup and keep it outside the web root.
2. Apply `database/auth_session_migration.sql` to add token expiry and revoke existing bearer tokens. This migration does not remove admin users or portfolio content.
3. Apply `database/live_db_update_migration.sql` only if its documented fields are not already present. It adds missing schema fields and marks all existing testimonials for manual review; it does not delete their text.
4. Set `CORS_ALLOWED_ORIGINS` in `api/.env` to the exact production frontend origin, plus only the development origins that are still needed. Example: `https://abdulsami.tech`.
5. Set the DB and Cloudinary values in `api/.env`. Cloudinary uploads are disabled until its values are configured. Keep both `.env` files out of deployment artifacts and version control.
6. Ensure at least one admin user exists with a unique password hash. Generate a hash locally with PHP's `password_hash($password, PASSWORD_DEFAULT)` and provision it through a protected database admin session. Do not reuse the previously published demo credentials.
7. Deploy the frontend build output and PHP API over HTTPS. Configure the hosting panel to enforce HTTPS if supported and confirm `/api` reaches the PHP backend.

The frontend uses `/api` by default. Set `VITE_API_URL` only when the API is hosted on a different origin; add that exact origin to the API allowlist.

## After deployment

- Sign in, verify protected API requests, and log out; old tokens are intentionally invalidated by the migration.
- Submit a contact form and verify the saved message appears in the Admin Panel.
- Review legacy testimonials in the Admin Panel and check the verification box only after confirming the author and publication permission.
- Add the correct repository and live-demo URLs for projects. The supplied repository did not identify unique project URLs, so project buttons are hidden until real URLs are entered.
- Provide the actual Google Search Console verification token through hosting configuration if you use that feature; no token is included in the repository.
