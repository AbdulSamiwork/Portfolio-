<?php
require_once __DIR__ . '/../../core/Database.php';
require_once __DIR__ . '/../../core/Response.php';
require_once __DIR__ . '/../../core/AuthMiddleware.php';

class ProjectsController {
    private static function safeUrl($value): string {
        $value = trim((string)$value);
        if (strlen($value) > 2048) Response::error('A project URL exceeds the maximum length.', 400);
        if ($value === '' || !filter_var($value, FILTER_VALIDATE_URL)) return '';
        $parts = parse_url($value);
        return strtolower($parts['scheme'] ?? '') === 'https' ? $value : '';
    }

    private static function text($value, int $maxLength, string $field): string {
        $value = trim((string)($value ?? ''));
        if (strlen($value) > $maxLength) Response::error($field . ' is too long.', 400);
        return $value;
    }

    private static function cloudinaryVideoUrl($value): string {
        $value = trim((string)($value ?? ''));
        if ($value === '') return '';
        if (strlen($value) > 2048 || !filter_var($value, FILTER_VALIDATE_URL)) {
            Response::error('Project video URL is invalid or too long.', 400);
        }
        $parts = parse_url($value);
        if (strtolower($parts['scheme'] ?? '') !== 'https' || strtolower($parts['host'] ?? '') !== 'res.cloudinary.com') {
            Response::error('Project videos must be stored on Cloudinary.', 400);
        }
        return $value;
    }

    private static function projectValues(array $data): array {
        $demoType = $data['demoType'] ?? (($data['showDemo'] ?? false) ? 'live' : 'none');
        if (!in_array($demoType, ['live', 'downloadable', 'none'], true)) Response::error('Invalid demo type.', 400);
        $demoUrl = self::safeUrl($data['demoUrl'] ?? ($data['demo'] ?? ''));
        if ($demoType !== 'none' && $demoUrl === '') Response::error('A valid HTTPS demo URL is required for this demo type.', 400);
        if ($demoType === 'live' && strtolower(parse_url($demoUrl, PHP_URL_HOST) ?: '') === 'github.com') Response::error('A Live Demo must point to the deployed application, not a GitHub page.', 400);
        if ($demoType === 'none') $demoUrl = '';

        $demoPlatform = self::text($data['demoPlatform'] ?? '', 60, 'Platform');
        $demoFileFormat = self::text($data['demoFileFormat'] ?? '', 40, 'File format');
        if ($demoType === 'downloadable' && ($demoPlatform === '' || $demoFileFormat === '')) Response::error('Platform and file format are required for downloadable demos.', 400);
        $source = self::text($data['demoSource'] ?? '', 2048, 'Download source');
        if ($source !== '' && self::safeUrl($source) === '') Response::error('Download source must be a valid HTTPS URL.', 400);

        $guide = $data['installationGuide'] ?? [];
        if (is_string($guide)) {
            $decodedGuide = json_decode($guide, true);
            $guide = is_array($decodedGuide) ? $decodedGuide : [];
        }
        if (!is_array($guide)) Response::error('Installation guide must be a structured object.', 400);
        $guide = [
            'title' => self::text($guide['title'] ?? '', 160, 'Guide title'),
            'introduction' => self::text($guide['introduction'] ?? '', 5000, 'Guide introduction'),
            'steps' => self::guideLines($guide['steps'] ?? [], 'Installation step'),
            'requirements' => self::guideLines($guide['requirements'] ?? [], 'Requirement'),
            'notes' => self::text($guide['notes'] ?? '', 5000, 'Guide notes'),
            'screenshots' => self::guideScreenshots($guide['screenshots'] ?? []),
        ];

        if ($demoType !== 'downloadable') $guide = [];
        $gallery = $data['galleryImages'] ?? [];
        if (!is_array($gallery) || count($gallery) > 12) Response::error('Project gallery must contain at most 12 images.', 400);
        $galleryImages = [];
        foreach ($gallery as $item) {
            if (!is_array($item)) Response::error('Invalid project gallery image.', 400);
            $url = self::safeUrl($item['url'] ?? '');
            if ($url === '') Response::error('Gallery image URLs must use HTTPS.', 400);
            $galleryImages[] = ['url' => $url, 'caption' => self::text($item['caption'] ?? '', 200, 'Image caption')];
        }
        $architecture = self::guideLines($data['architecture'] ?? [], 'Architecture layer');
        return [
            'videoUrl' => self::cloudinaryVideoUrl($data['videoUrl'] ?? ''),
            'videoCaptionsUrl' => self::safeUrl($data['videoCaptionsUrl'] ?? ''),
            'galleryImages' => $galleryImages,
            'architecture' => $architecture,
            'role' => self::text($data['role'] ?? '', 5000, 'Contribution'),
            'challenge' => self::text($data['challenge'] ?? '', 5000, 'Challenge'),
            'outcome' => self::text($data['outcome'] ?? '', 5000, 'Outcome'),
            'demoType' => $demoType,
            'demoUrl' => $demoUrl,
            'showDemo' => $demoType === 'live' ? 1 : 0,
            'demoButtonLabel' => self::text($data['demoButtonLabel'] ?? '', 100, 'Demo button label'),
            'demoPlatform' => $demoType === 'downloadable' ? $demoPlatform : null,
            'demoFileFormat' => $demoType === 'downloadable' ? $demoFileFormat : null,
            'demoVersion' => self::text($data['demoVersion'] ?? '', 60, 'Application version'),
            'demoFileSize' => self::text($data['demoFileSize'] ?? '', 60, 'File size'),
            'demoSource' => $source,
            'demoDependencies' => self::text($data['demoDependencies'] ?? '', 1000, 'Dependencies'),
            'installationGuideTitle' => $guide['title'] ?? '',
            'installationGuideContent' => json_encode($guide, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ];
    }

    private static function guideLines($value, string $field): array {
        if (!is_array($value)) Response::error($field . ' values must be a list.', 400);
        if (count($value) > 100) Response::error('Too many ' . strtolower($field) . ' entries.', 400);
        return array_values(array_map(static function($line) use ($field) {
            $line = trim(strip_tags((string)$line));
            if (strlen($line) > 1000) Response::error($field . ' is too long.', 400);
            return $line;
        }, $value));
    }

    private static function guideScreenshots($value): array {
        if (!is_array($value) || count($value) > 30) Response::error('Guide screenshots must be a list of at most 30 items.', 400);
        $screenshots = [];
        foreach ($value as $shot) {
            if (!is_array($shot)) Response::error('Invalid guide screenshot.', 400);
            $url = self::safeUrl($shot['url'] ?? '');
            if ($url === '') Response::error('Screenshot URLs must use HTTPS.', 400);
            $screenshots[] = ['url' => $url, 'caption' => self::text($shot['caption'] ?? '', 200, 'Screenshot caption')];
        }
        return $screenshots;
    }

    public static function handle() {
        AuthMiddleware::verifyAdmin();
        $method = $_SERVER['REQUEST_METHOD'];
        $data = Response::getJsonInput();
        $db = Database::getInstance();
        if (!$db) Response::error('Portfolio database is unavailable.', 503);

        if ($method === 'POST') {
            if ($db) {
                $project = self::projectValues($data);
                $github = self::safeUrl($data['github'] ?? '');
                $stmt = $db->prepare("INSERT INTO portfolio_projects (title, subtitle, category, category_badge, image, video_url, video_captions_url, gallery_images_json, architecture_json, role_description, challenge, outcome, tech_json, summary, highlights_json, github_url, demo_url, show_demo, is_in_progress, demo_type, demo_button_label, demo_platform, demo_file_format, demo_version, demo_file_size, demo_source, demo_dependencies, installation_guide_title, installation_guide_content) VALUES (:title, :subtitle, :category, :badge, :image, :video_url, :video_captions_url, :gallery_images, :architecture, :role, :challenge, :outcome, :tech, :summary, :highlights, :github, :demo_url, :show_demo, :is_in_progress, :demo_type, :demo_button_label, :demo_platform, :demo_file_format, :demo_version, :demo_file_size, :demo_source, :demo_dependencies, :guide_title, :guide_content)");
                $stmt->execute([
                    ':title' => $data['title'] ?? '',
                    ':subtitle' => $data['subtitle'] ?? '',
                    ':category' => $data['category'] ?? 'web',
                    ':badge' => $data['categoryBadge'] ?? 'Full-Stack Web',
                    ':image' => $data['image'] ?? '/images/project_gristmill.webp',
                    ':video_url' => $project['videoUrl'],
                    ':video_captions_url' => $project['videoCaptionsUrl'] ?: null,
                    ':gallery_images' => json_encode($project['galleryImages'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), ':architecture' => json_encode($project['architecture'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ':role' => $project['role'], ':challenge' => $project['challenge'], ':outcome' => $project['outcome'],
                    ':tech' => json_encode($data['tech'] ?? []),
                    ':summary' => $data['summary'] ?? '',
                    ':highlights' => json_encode($data['highlights'] ?? []),
                    ':github' => $github,
                    ':demo_url' => $project['demoUrl'], ':show_demo' => $project['showDemo'],
                    ':is_in_progress' => !empty($data['isInProgress']) ? 1 : 0,
                    ':demo_type' => $project['demoType'], ':demo_button_label' => $project['demoButtonLabel'],
                    ':demo_platform' => $project['demoPlatform'], ':demo_file_format' => $project['demoFileFormat'],
                    ':demo_version' => $project['demoVersion'], ':demo_file_size' => $project['demoFileSize'],
                    ':demo_source' => $project['demoSource'], ':demo_dependencies' => $project['demoDependencies'],
                    ':guide_title' => $project['installationGuideTitle'], ':guide_content' => $project['installationGuideContent']
                ]);
                $data['id'] = $db->lastInsertId();
                $data = array_merge($data, $project);
            }
            Response::json(["status" => "success", "message" => "Project card added successfully.", "data" => $data], 201);
        } elseif ($method === 'PUT') {
            $id = $_GET['id'] ?? ($data['id'] ?? null);
            if (!filter_var($id, FILTER_VALIDATE_INT) || (int)$id < 1) Response::error('A valid project id is required.', 400);
            if ($id && $db) {
                $project = self::projectValues($data);
                $github = self::safeUrl($data['github'] ?? '');
                $stmt = $db->prepare("UPDATE portfolio_projects SET 
                    title = :title, subtitle = :subtitle, category = :category, 
                    category_badge = :badge, image = :image, video_url = :video_url, video_captions_url = :video_captions_url, gallery_images_json = :gallery_images,
                    architecture_json = :architecture, role_description = :role, challenge = :challenge, outcome = :outcome, tech_json = :tech, 
                    summary = :summary, highlights_json = :highlights, github_url = :github,
                    demo_url = :demo_url, show_demo = :show_demo, is_in_progress = :is_in_progress,
                    demo_type = :demo_type, demo_button_label = :demo_button_label, demo_platform = :demo_platform,
                    demo_file_format = :demo_file_format, demo_version = :demo_version, demo_file_size = :demo_file_size,
                    demo_source = :demo_source, demo_dependencies = :demo_dependencies,
                    installation_guide_title = :guide_title, installation_guide_content = :guide_content
                    WHERE id = :id");
                $stmt->execute([
                    ':id' => $id,
                    ':title' => $data['title'] ?? '',
                    ':subtitle' => $data['subtitle'] ?? '',
                    ':category' => $data['category'] ?? 'web',
                    ':badge' => $data['categoryBadge'] ?? 'Full-Stack Web',
                    ':image' => $data['image'] ?? '',
                    ':video_url' => $project['videoUrl'],
                    ':video_captions_url' => $project['videoCaptionsUrl'] ?: null,
                    ':gallery_images' => json_encode($project['galleryImages'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), ':architecture' => json_encode($project['architecture'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ':role' => $project['role'], ':challenge' => $project['challenge'], ':outcome' => $project['outcome'],
                    ':tech' => json_encode($data['tech'] ?? []),
                    ':summary' => $data['summary'] ?? '',
                    ':highlights' => json_encode($data['highlights'] ?? []),
                    ':github' => $github,
                    ':demo_url' => $project['demoUrl'], ':show_demo' => $project['showDemo'],
                    ':is_in_progress' => !empty($data['isInProgress']) ? 1 : 0,
                    ':demo_type' => $project['demoType'], ':demo_button_label' => $project['demoButtonLabel'],
                    ':demo_platform' => $project['demoPlatform'], ':demo_file_format' => $project['demoFileFormat'],
                    ':demo_version' => $project['demoVersion'], ':demo_file_size' => $project['demoFileSize'],
                    ':demo_source' => $project['demoSource'], ':demo_dependencies' => $project['demoDependencies'],
                    ':guide_title' => $project['installationGuideTitle'], ':guide_content' => $project['installationGuideContent']
                ]);
                if ($stmt->rowCount() === 0) {
                    $check = $db->prepare('SELECT id FROM portfolio_projects WHERE id = :id');
                    $check->execute([':id' => $id]);
                    if (!$check->fetch()) Response::notFound('Project not found.');
                }
            }
            Response::success(array_merge($data, $project), "Project card updated successfully.");
        } elseif ($method === 'DELETE') {
            $id = $_GET['id'] ?? ($data['id'] ?? null);
            if (!filter_var($id, FILTER_VALIDATE_INT) || (int)$id < 1) Response::error('A valid project id is required.', 400);
            if ($id && $db) {
                $stmt = $db->prepare("DELETE FROM portfolio_projects WHERE id = :id");
                $stmt->execute([':id' => $id]);
                if ($stmt->rowCount() !== 1) Response::notFound('Project not found.');
            }
            Response::success(null, "Project card deleted successfully.");
        } else {
            Response::error("Unsupported HTTP method", 405);
        }
    }
}
