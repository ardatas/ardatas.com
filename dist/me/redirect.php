<?php
require __DIR__ . '/clicks.php';

$alias = basename(dirname($_SERVER['SCRIPT_NAME']));
foreach ($links as $link) {
    if (($link['short'] ?? null) !== $alias) continue;
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && !str_contains($_SERVER['HTTP_SEC_PURPOSE'] ?? '', 'prefetch')) {
        $source = $_GET['utm_source'] ?? '';
        if (!is_string($source) || $source === '') {
            $source = parse_url($_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST) ?: '';
        }
        countClick($link['id'], 'shortcut', $source);
    }
    header('Location: ' . $link['url'], true, 302);
    exit;
}
http_response_code(404);
