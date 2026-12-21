<?php
/**
 * Public Read-Only Site Content Endpoint for Live CMS Hydration
 */
define('PT_NO_SESSION', true);
require_once __DIR__ . '/Pranaadmin/auth.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');

echo json_encode(pt_get_site_content(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
