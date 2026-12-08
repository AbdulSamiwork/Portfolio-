<?php
/** Small file-backed limiter for shared-hosting deployments without Redis. */
class RateLimiter {
    public static function allow(string $scope, string $identity, int $limit, int $windowSeconds): bool {
        $dir = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'portfolio-rate-limits';
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return false;
        $path = $dir . DIRECTORY_SEPARATOR . hash('sha256', $scope . '|' . $identity) . '.json';
        $handle = @fopen($path, 'c+');
        if (!$handle) return false;
        try {
            if (!flock($handle, LOCK_EX)) return false;
            $raw = stream_get_contents($handle);
            $events = json_decode($raw ?: '[]', true);
            if (!is_array($events)) $events = [];
            $now = time();
            $events = array_values(array_filter($events, static fn($t) => is_int($t) && $t > $now - $windowSeconds));
            $allowed = count($events) < $limit;
            if ($allowed) $events[] = $now;
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, json_encode($events));
            fflush($handle);
            flock($handle, LOCK_UN);
            return $allowed;
        } finally {
            fclose($handle);
        }
    }
}
