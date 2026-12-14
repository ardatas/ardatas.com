<?php
require __DIR__ . '/clicks.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_PROFILE_CLICK'] ?? '') !== '1') {
    http_response_code(405);
    exit;
}
$id = $_POST['id'] ?? '';
$source = $_POST['source'] ?? '';
if (!in_array($id, array_column($links, 'id'), true) || !is_string($source)) {
    http_response_code(400);
    exit;
}
countClick($id, 'profile', $source);
http_response_code(204);
