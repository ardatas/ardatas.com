<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Cache-Control: no-store');
$links = json_decode(file_get_contents(__DIR__ . '/links.json'), true, flags: JSON_THROW_ON_ERROR);

function platform(string $source): string {
    $source = strtolower(trim($source, " ."));
    if ($source === '') return 'direct';
    $platforms = [
        'instagram' => ['ig', 'instagram.com'], 'tiktok' => ['tiktok.com'],
        'x' => ['twitter', 'twitter.com', 't.co', 'x.com'],
        'linkedin' => ['in', 'linkedin.com', 'lnkd.in'], 'github' => ['github.com'],
        'facebook' => ['fb', 'facebook.com'], 'youtube' => ['youtube.com', 'youtu.be'],
        'threads' => ['threads.net', 'threads.com'], 'reddit' => ['reddit.com'],
        'google' => ['google.com', 'google.de'], 'website' => ['ardatas.com'],
        'qr' => [],
    ];
    foreach ($platforms as $name => $domains) {
        if ($source === $name) return $name;
        foreach ($domains as $domain) {
            if ($source === $domain || str_ends_with($source, '.' . $domain)) return $name;
        }
    }
    return 'other';
}

function countClick(string $id, string $channel, string $source): void {
    // Store only daily counters. A logging failure must never block a redirect.
    try {
        umask(0077);
        $dir = getenv('PROFILE_PRIVATE_DIR') ?: dirname($_SERVER['DOCUMENT_ROOT']) . '/.ardatas-profile';
        if (!is_dir($dir) && !mkdir($dir, 0700) && !is_dir($dir)) return;
        $db = new PDO('sqlite:' . $dir . '/clicks.sqlite', options: [PDO::ATTR_TIMEOUT => 1]);
        $db->exec('CREATE TABLE IF NOT EXISTS clicks (
            day TEXT, link TEXT, channel TEXT, platform TEXT, clicks INTEGER,
            PRIMARY KEY(day, link, channel, platform))');
        $db->prepare('INSERT INTO clicks VALUES (CURRENT_DATE, ?, ?, ?, 1)
            ON CONFLICT DO UPDATE SET clicks = clicks + 1')
            ->execute([$id, $channel, platform($source)]);
    } catch (Throwable $e) {
        error_log('Profile click counter unavailable');
    }
}
