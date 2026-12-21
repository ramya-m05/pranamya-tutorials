<?php
/**
 * Counts website visits for the admin dashboard.
 *
 * Only daily totals are kept: no IP addresses, cookies or personal details.
 * site-nav.js calls this once per page view and says whether it is the
 * device's first view of the day.
 */
define('PT_NO_SESSION', true);
require_once __DIR__ . '/Pranaadmin/auth.php';

header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    exit;
}

$page = (string)($_POST['page'] ?? '');
$isBot = preg_match('/bot|crawl|spider|slurp|headless|lighthouse/i', $_SERVER['HTTP_USER_AGENT'] ?? '');

// Only real pages of this website are counted.
if (!$isBot && preg_match('/^[a-z0-9-]+\.html$/', $page) && is_file(__DIR__ . '/' . $page)) {
    $isNewToday = ($_POST['new'] ?? '') === '1';
    pt_update_json(PT_VISITS_FILE, function (array $days) use ($page, $isNewToday): array {
        $today = date('Y-m-d');
        $day = $days[$today] ?? ['visitors' => 0, 'views' => 0, 'pages' => []];
        $day['visitors'] += $isNewToday ? 1 : 0;
        $day['views']++;
        $day['pages'][$page] = ($day['pages'][$page] ?? 0) + 1;
        $days[$today] = $day;
        ksort($days);
        return array_slice($days, -400, null, true); // A little over a year
    });
}

http_response_code(204);
