<?php
/**
 * Shows a photo added in the admin dashboard when it is kept in the private folder
 * outside the website. .htaccess sends /uploads/<name>.jpg here if no such file is public.
 */
define('PT_NO_SESSION', true);
require_once __DIR__ . '/Pranaadmin/auth.php';

$name = (string)($_GET['name'] ?? '');
$file = PT_UPLOADS_DIR . '/' . $name;
if (!preg_match('/^[0-9a-f-]+\.jpg$/D', $name) || !is_file($file)) {
    http_response_code(404);
    exit;
}
header('Content-Type: image/jpeg');
header('Content-Length: ' . filesize($file));
header('Cache-Control: public, max-age=31536000');
header('X-Content-Type-Options: nosniff');
readfile($file);
