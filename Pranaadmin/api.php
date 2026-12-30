<?php
/**
 * Pranamya Tutorials - Admin Dashboard JSON API
 */
require_once __DIR__ . '/auth.php';

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store, no-cache, must-revalidate');

$action = $_GET['action'] ?? '';

if ($action === 'export_csv') {
    if (!pt_is_logged_in()) {
        http_response_code(401);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Unauthorized';
        exit;
    }
    $enquiries = array_map('pt_normalize_enquiry', pt_read_json(PT_ENQUIRIES_FILE, []));
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="pranamya-enquiries-' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF"); // Lets Excel read dashes and Kannada text correctly
    // Stop spreadsheet apps from running visitor-supplied text as a formula.
    $safeCell = fn(string $v): string =>
        preg_match('/^[=+\-@\t\r]/', $v) && !preg_match('/^\+?[0-9]+$/', $v) ? "'" . $v : $v;
    fputcsv($out, ['Enquiry ID', 'Date/Time', 'Student Name', 'Parent Name', 'Phone', 'Email', 'Course', 'Status', 'Source', 'Message', 'Counselor Notes'], ',', '"', '');
    foreach ($enquiries as $row) {
        fputcsv($out, array_map($safeCell, [
            $row['enquiry_id'],
            $row['timestamp'],
            $row['student_name'],
            $row['parent_name'],
            $row['phone'],
            $row['email'],
            $row['course'],
            $row['status'],
            $row['source'],
            $row['message'],
            $row['notes'],
        ]), ',', '"', '');
    }
    fclose($out);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

function pt_json_response(array $payload, int $code = 200): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$body = [];
if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '{}', true);
    $body = is_array($decoded) ? $decoded : $_POST;
}

// Public session/setup status check
if ($action === 'me') {
    if (!pt_is_setup_complete()) {
        pt_setup_code(); // Creates data/admin_setup.json for the owner to open
    }
    pt_json_response([
        'success' => true,
        'setup_complete' => pt_is_setup_complete(),
        'authenticated' => pt_is_logged_in(),
        'username' => $_SESSION['pt_admin_user'] ?? null,
        'csrf_token' => pt_csrf_token(),
    ]);
}

// All mutating actions require POST + CSRF token
if ($method === 'POST') {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf_token'] ?? '');
    if (!pt_verify_csrf((string)$token)) {
        pt_json_response(['success' => false, 'message' => 'Invalid or expired security token. Please refresh and try again.'], 403);
    }
}

// First-time Admin Account Setup (only allowed if no admin exists yet)
if ($action === 'setup' && $method === 'POST') {
    if (pt_is_setup_complete()) {
        pt_json_response(['success' => false, 'message' => 'Admin account is already configured.'], 400);
    }
    if (pt_is_locked_out()) {
        pt_json_response(['success' => false, 'message' => 'Too many failed attempts. Please try again in 15 minutes.'], 429);
    }
    $setupCode = pt_setup_code();
    if ($setupCode === '') {
        pt_json_response(['success' => false, 'message' => 'Could not create the setup code. Check /data/ directory permissions.'], 500);
    }
    if (!hash_equals($setupCode, strtolower(trim((string)($body['setup_code'] ?? ''))))) {
        pt_record_failed_attempt();
        pt_json_response(['success' => false, 'message' => 'Incorrect setup code. Open data/admin_setup.json on your hosting to find it.'], 403);
    }
    $username = trim((string)($body['username'] ?? 'admin'));
    $password = (string)($body['password'] ?? '');
    if (strlen($username) < 3 || strlen($password) < 8) {
        pt_json_response(['success' => false, 'message' => 'Username must be at least 3 characters and password at least 8 characters.'], 400);
    }
    $authData = [
        'username' => $username,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
        'created_at' => date('Y-m-d H:i:s'),
    ];
    $created = false;
    $saved = pt_update_json(PT_AUTH_FILE, function (array $existing) use ($authData, &$created): ?array {
        if (!empty($existing['password_hash'])) {
            return null;
        }
        $created = true;
        return $authData;
    });
    if ($saved && !$created) {
        pt_json_response(['success' => false, 'message' => 'Admin account is already configured.'], 400);
    }
    if (!$saved) {
        pt_json_response(['success' => false, 'message' => 'Could not save admin credentials. Check /data/ directory permissions.'], 500);
    }
    @unlink(PT_SETUP_FILE);
    session_regenerate_id(true);
    $_SESSION['pt_admin_user'] = $username;
    pt_json_response(['success' => true, 'username' => $username, 'csrf_token' => pt_csrf_token()]);
}

// Login
if ($action === 'login' && $method === 'POST') {
    if (!pt_is_setup_complete()) {
        pt_json_response(['success' => false, 'message' => 'Please complete first-time admin setup first.'], 400);
    }
    if (pt_is_locked_out()) {
        pt_json_response(['success' => false, 'message' => 'Too many failed attempts. Please try again in 15 minutes.'], 429);
    }
    $username = trim((string)($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');
    $auth = pt_read_json(PT_AUTH_FILE, []);
    if (
        strcasecmp($username, (string)($auth['username'] ?? '')) !== 0 ||
        !password_verify($password, (string)($auth['password_hash'] ?? ''))
    ) {
        pt_record_failed_attempt();
        usleep(350000); // Slow down brute-force attempts
        pt_json_response(['success' => false, 'message' => 'Invalid username or password.'], 401);
    }
    pt_clear_failed_attempts();
    session_regenerate_id(true);
    $_SESSION['pt_admin_user'] = $auth['username'];
    pt_json_response(['success' => true, 'username' => $auth['username'], 'csrf_token' => pt_csrf_token()]);
}

// Logout
if ($action === 'logout' && $method === 'POST') {
    $_SESSION = [];
    session_destroy();
    pt_json_response(['success' => true]);
}

// Everything below requires authentication
if (!pt_is_logged_in()) {
    pt_json_response(['success' => false, 'message' => 'Authentication required.'], 401);
}

// Dashboard Overview + Enquiries + CMS Content
if ($action === 'get_dashboard') {
    $rawEnquiries = pt_read_json(PT_ENQUIRIES_FILE, []);
    $enquiries = array_map('pt_normalize_enquiry', $rawEnquiries);

    $statusCounts = [
        'New' => 0,
        'Contacted' => 0,
        'Demo Scheduled' => 0,
        'Enrolled' => 0,
        'Closed' => 0,
    ];
    $courseCounts = [];
    $sourceCounts = [];
    foreach ($enquiries as $item) {
        $st = $item['status'];
        $statusCounts[$st] = ($statusCounts[$st] ?? 0) + 1;
        $c = trim($item['course']) !== '' ? $item['course'] : 'Unspecified';
        $courseCounts[$c] = ($courseCounts[$c] ?? 0) + 1;
        $src = trim($item['source']) !== '' ? $item['source'] : 'Website';
        $sourceCounts[$src] = ($sourceCounts[$src] ?? 0) + 1;
    }
    arsort($courseCounts);
    arsort($sourceCounts);

    $total = count($enquiries);
    $enrolled = $statusCounts['Enrolled'];
    $conversionRate = $total > 0 ? round(($enrolled / $total) * 100, 1) : 0;

    pt_json_response([
        'success' => true,
        'analytics' => [
            'total' => $total,
            'new_leads' => $statusCounts['New'],
            'contacted' => $statusCounts['Contacted'],
            'demo_scheduled' => $statusCounts['Demo Scheduled'],
            'enrolled' => $enrolled,
            'closed' => $statusCounts['Closed'],
            'conversion_rate' => $conversionRate,
            'by_status' => $statusCounts,
            'by_course' => $courseCounts,
            'by_source' => $sourceCounts,
        ],
        'visits' => pt_visit_summary(),
        'enquiries' => $enquiries,
        'site_content' => pt_get_site_content(),
    ]);
}

// Add Enquiry Manually
if ($action === 'add_enquiry' && $method === 'POST') {
    $studentName = trim((string)($body['student_name'] ?? ''));
    $phone = pt_clean_mobile((string)($body['phone'] ?? ''));
    $course = trim((string)($body['course'] ?? ''));
    if ($studentName === '' || $course === '') {
        pt_json_response(['success' => false, 'message' => 'Student name and course are required.'], 400);
    }
    if ($phone === '') {
        pt_json_response(['success' => false, 'message' => 'Please enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.'], 400);
    }
    $newRow = pt_normalize_enquiry([
        'enquiry_id'   => 'PT-' . date('Ymd-His') . '-' . random_int(100, 999),
        'timestamp'    => date('Y-m-d H:i:s'),
        'student_name' => $studentName,
        'parent_name'  => trim((string)($body['parent_name'] ?? '')) ?: 'N/A',
        'phone'        => $phone,
        'email'        => trim((string)($body['email'] ?? '')) ?: 'Not Provided',
        'course'       => $course,
        'message'      => trim((string)($body['message'] ?? '')),
        'status'       => (string)($body['status'] ?? 'New'),
        'notes'        => trim((string)($body['notes'] ?? '')),
        'source'       => trim((string)($body['source'] ?? 'Walk-in / Phone')),
    ]);
    $saved = pt_update_json(PT_ENQUIRIES_FILE, function (array $list) use ($newRow): array {
        array_unshift($list, $newRow);
        return $list;
    });
    if (!$saved) {
        pt_json_response(['success' => false, 'message' => 'Failed to save enquiry.'], 500);
    }
    pt_json_response(['success' => true, 'enquiry' => $newRow]);
}

// Update Enquiry (status, notes, details)
if ($action === 'update_enquiry' && $method === 'POST') {
    $id = trim((string)($body['enquiry_id'] ?? ''));
    if ($id === '') {
        pt_json_response(['success' => false, 'message' => 'Missing enquiry_id.'], 400);
    }
    if (isset($body['phone'])) {
        $body['phone'] = pt_clean_mobile((string)$body['phone']);
        if ($body['phone'] === '') {
            pt_json_response(['success' => false, 'message' => 'Please enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.'], 400);
        }
    }
    $found = false;
    $saved = pt_update_json(PT_ENQUIRIES_FILE, function (array $list) use ($id, $body, &$found): ?array {
        foreach ($list as &$row) {
            if (($row['enquiry_id'] ?? '') === $id) {
                if (isset($body['status'])) $row['status'] = (string)$body['status'];
                foreach (['notes', 'parent_name', 'course', 'phone'] as $field) {
                    if (isset($body[$field])) $row[$field] = trim((string)$body[$field]);
                }
                $row = pt_normalize_enquiry($row);
                $found = true;
                break;
            }
        }
        unset($row);
        return $found ? $list : null;
    });
    if ($saved && !$found) {
        pt_json_response(['success' => false, 'message' => 'Enquiry not found.'], 404);
    }
    if (!$saved) {
        pt_json_response(['success' => false, 'message' => 'Failed to update enquiry.'], 500);
    }
    pt_json_response(['success' => true]);
}

// Delete Enquiry
if ($action === 'delete_enquiry' && $method === 'POST') {
    $id = trim((string)($body['enquiry_id'] ?? ''));
    if ($id === '') {
        pt_json_response(['success' => false, 'message' => 'Missing enquiry_id.'], 400);
    }
    $found = false;
    $saved = pt_update_json(PT_ENQUIRIES_FILE, function (array $list) use ($id, &$found): ?array {
        $filtered = array_values(array_filter($list, fn($r) => ($r['enquiry_id'] ?? '') !== $id));
        $found = count($filtered) !== count($list);
        return $found ? $filtered : null;
    });
    if ($saved && !$found) {
        pt_json_response(['success' => false, 'message' => 'Enquiry not found.'], 404);
    }
    if (!$saved) {
        pt_json_response(['success' => false, 'message' => 'Failed to delete enquiry.'], 500);
    }
    pt_json_response(['success' => true]);
}

// Save Website CMS Content
// Store one photo. The dashboard shrinks it and converts it to JPEG before sending it.
if ($action === 'upload_photo' && $method === 'POST') {
    $file = $_FILES['photo'] ?? null;
    if (!is_array($file) || ($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        pt_json_response(['success' => false, 'message' => 'The photo did not upload. Please try again.'], 400);
    }
    $info = @getimagesize($file['tmp_name']);
    if (!$info || $info[2] !== IMAGETYPE_JPEG || $file['size'] > 5 * 1024 * 1024) {
        pt_json_response(['success' => false, 'message' => 'Please choose a photo (JPG, PNG or WebP).'], 400);
    }
    $name = date('Ymd') . '-' . bin2hex(random_bytes(8)) . '.jpg';
    if ((!is_dir(PT_UPLOADS_DIR) && !mkdir(PT_UPLOADS_DIR, 0755, true)) || !move_uploaded_file($file['tmp_name'], PT_UPLOADS_DIR . '/' . $name)) {
        pt_json_response(['success' => false, 'message' => 'Could not store the photo. Check /uploads/ directory permissions.'], 500);
    }
    chmod(PT_UPLOADS_DIR . '/' . $name, 0644);
    pt_json_response(['success' => true, 'image' => 'uploads/' . $name, 'width' => $info[0], 'height' => $info[1]]);
}

if ($action === 'save_content' && $method === 'POST') {
    $incoming = $body['site_content'] ?? null;
    if (!is_array($incoming)) {
        pt_json_response(['success' => false, 'message' => 'Invalid content payload.'], 400);
    }
    $current = pt_get_site_content();
    $gallery = is_array($incoming['gallery'] ?? null) ? pt_clean_gallery($incoming['gallery']) : $current['gallery'];
    if (!$gallery) {
        pt_json_response(['success' => false, 'message' => 'Keep at least one photo in the gallery.'], 400);
    }
    $updated = [
        'hero'         => is_array($incoming['hero'] ?? null) ? pt_clean_section('hero', $incoming['hero']) : $current['hero'],
        'play'         => is_array($incoming['play'] ?? null) ? pt_clean_section('play', $incoming['play']) : $current['play'],
        'gallery'      => $gallery,
        'announcement' => is_array($incoming['announcement'] ?? null) ? $incoming['announcement'] : $current['announcement'],
        'contact'      => is_array($incoming['contact'] ?? null) ? $incoming['contact'] : $current['contact'],
        'courses'      => is_array($incoming['courses'] ?? null) ? $incoming['courses'] : $current['courses'],
        'faculty'      => is_array($incoming['faculty'] ?? null) ? array_values($incoming['faculty']) : $current['faculty'],
        'faqs'         => is_array($incoming['faqs'] ?? null) ? array_values($incoming['faqs']) : $current['faqs'],
        'lead_gen'     => is_array($incoming['lead_gen'] ?? null) ? $incoming['lead_gen'] : $current['lead_gen'],
        'updated_at'   => date('Y-m-d H:i:s'),
    ];
    if (!pt_write_json(PT_CONTENT_FILE, $updated)) {
        pt_json_response(['success' => false, 'message' => 'Failed to save website content.'], 500);
    }
    pt_delete_unused_photos($current, $updated);
    pt_json_response(['success' => true, 'site_content' => $updated]);
}

// Change Admin Password
if ($action === 'change_password' && $method === 'POST') {
    $currentPw = (string)($body['current_password'] ?? '');
    $newPw = (string)($body['new_password'] ?? '');
    if (strlen($newPw) < 8) {
        pt_json_response(['success' => false, 'message' => 'New password must be at least 8 characters.'], 400);
    }
    $auth = pt_read_json(PT_AUTH_FILE, []);
    if (!password_verify($currentPw, (string)($auth['password_hash'] ?? ''))) {
        pt_json_response(['success' => false, 'message' => 'Current password is incorrect.'], 401);
    }
    $auth['password_hash'] = password_hash($newPw, PASSWORD_DEFAULT);
    $auth['updated_at'] = date('Y-m-d H:i:s');
    if (!pt_write_json(PT_AUTH_FILE, $auth)) {
        pt_json_response(['success' => false, 'message' => 'Failed to update password.'], 500);
    }
    pt_json_response(['success' => true, 'message' => 'Password updated successfully.']);
}

pt_json_response(['success' => false, 'message' => 'Unknown action.'], 400);
