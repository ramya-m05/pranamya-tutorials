<?php
/**
 * Pranamya Tutorials - Admin Auth, CSRF, and JSON Storage Helpers
 */

date_default_timezone_set('Asia/Kolkata');

// Public endpoints define PT_NO_SESSION so visitors are not given an admin session cookie.
if (!defined('PT_NO_SESSION') && session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
    session_set_cookie_params([
        'lifetime' => 60 * 60 * 8,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

// Enquiries, the login and uploaded photos are kept beside the website folder, where replacing
// the website's files cannot delete them. Without that folder they stay inside the website.
$ptPrivateDir = dirname(__DIR__, 2) . '/pranamya-private';
define('PT_STORAGE_DIR', @is_dir($ptPrivateDir . '/data') && @is_dir($ptPrivateDir . '/uploads') ? $ptPrivateDir : dirname(__DIR__));
define('PT_DATA_DIR', PT_STORAGE_DIR . '/data');
define('PT_AUTH_FILE', PT_DATA_DIR . '/admin_auth.json');
define('PT_ENQUIRIES_FILE', PT_DATA_DIR . '/enquiries.json');
define('PT_CONTENT_FILE', PT_DATA_DIR . '/site_content.json');
define('PT_VISITS_FILE', PT_DATA_DIR . '/visits.json');
define('PT_SETUP_FILE', PT_DATA_DIR . '/admin_setup.json');
define('PT_ATTEMPTS_FILE', PT_DATA_DIR . '/login_attempts.json');
define('PT_UPLOADS_DIR', PT_STORAGE_DIR . '/uploads');
define('PT_MAX_ATTEMPTS', 5);
define('PT_LOCKOUT_SECONDS', 15 * 60);

function pt_ensure_data_dir(): void {
    if (!is_dir(PT_DATA_DIR)) {
        mkdir(PT_DATA_DIR, 0755, true);
    }
}

function pt_read_json(string $file, $default = []) {
    if (!is_file($file)) {
        return $default;
    }
    $raw = file_get_contents($file);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $default;
}

function pt_write_json(string $file, array $data): bool {
    pt_ensure_data_dir();
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    if ($json === false) {
        return false;
    }
    // Write to a temporary file first so a crash never leaves a half-written data file.
    $tmp = $file . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if (file_put_contents($tmp, $json) !== strlen($json) || !rename($tmp, $file)) {
        @unlink($tmp);
        return false;
    }
    return true;
}

/**
 * Read, change and save a JSON file while holding an exclusive lock, so that
 * simultaneous requests cannot overwrite each other.
 *
 * $change receives the current data and returns the new data, or null to leave
 * the file as it is. An unreadable file is copied aside before it is replaced.
 */
function pt_update_json(string $file, callable $change): bool {
    pt_ensure_data_dir();
    $lock = fopen($file . '.lock', 'c');
    if ($lock === false) {
        return false;
    }
    try {
        if (!flock($lock, LOCK_EX)) {
            return false;
        }
        $data = [];
        if (is_file($file)) {
            $raw = file_get_contents($file);
            if ($raw === false) {
                return false;
            }
            if (trim($raw) !== '') {
                $data = json_decode($raw, true);
                if (!is_array($data)) {
                    $backup = preg_replace('/\.json$/', '', $file) . '.damaged-' . date('Ymd-His') . '-' . random_int(100, 999) . '.json';
                    if (!copy($file, $backup)) {
                        return false;
                    }
                    error_log('Pranamya admin: damaged data file kept as ' . basename($backup));
                    $data = [];
                }
            }
        }
        $updated = $change($data);
        return $updated === null ? true : pt_write_json($file, $updated);
    } finally {
        fclose($lock);
    }
}

/**
 * One-time code proving that the person creating the admin account can open
 * files on the server. It is only ever shown inside /data/admin_setup.json.
 */
function pt_setup_code(): string {
    $code = '';
    pt_update_json(PT_SETUP_FILE, function (array $saved) use (&$code): ?array {
        $code = (string)($saved['setup_code'] ?? '');
        if ($code !== '') {
            return null;
        }
        $code = bin2hex(random_bytes(8));
        return ['setup_code' => $code];
    });
    return $code;
}

function pt_attempt_key(): string {
    return hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function pt_is_locked_out(): bool {
    $times = pt_read_json(PT_ATTEMPTS_FILE, [])[pt_attempt_key()] ?? [];
    $recent = array_filter($times, fn($t) => $t > time() - PT_LOCKOUT_SECONDS);
    return count($recent) >= PT_MAX_ATTEMPTS;
}

function pt_record_failed_attempt(): void {
    pt_update_json(PT_ATTEMPTS_FILE, function (array $all): array {
        $cutoff = time() - PT_LOCKOUT_SECONDS;
        foreach ($all as $key => $times) {
            $all[$key] = array_values(array_filter($times, fn($t) => $t > $cutoff));
        }
        $all[pt_attempt_key()][] = time();
        return array_filter($all);
    });
}

function pt_clear_failed_attempts(): void {
    pt_update_json(PT_ATTEMPTS_FILE, function (array $all): array {
        unset($all[pt_attempt_key()]);
        return $all;
    });
}

function pt_is_setup_complete(): bool {
    $auth = pt_read_json(PT_AUTH_FILE, []);
    return !empty($auth['username']) && !empty($auth['password_hash']);
}

function pt_is_logged_in(): bool {
    return !empty($_SESSION['pt_admin_user']) && pt_is_setup_complete();
}

function pt_csrf_token(): string {
    if (empty($_SESSION['pt_csrf_token'])) {
        $_SESSION['pt_csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['pt_csrf_token'];
}

function pt_verify_csrf(string $token): bool {
    return !empty($_SESSION['pt_csrf_token']) && hash_equals($_SESSION['pt_csrf_token'], $token);
}

function pt_default_site_content(): array {
    return [
        'announcement' => [
            'text' => 'Admissions open for academic year 2026–27',
            'cta_label' => 'Book a free demo',
            'cta_href' => 'contact.html',
            'enabled' => true,
        ],
        // The same wording and photos as the website's own HTML.
        'hero' => [
            'eyebrow' => 'Learning that feels like a little “aha!”',
            'headline_1' => 'Big ideas.',
            'headline_2' => 'Bright futures.',
            'intro' => 'Good grades start with that lovely moment when a tricky idea finally makes sense. Let’s find more of those moments, together.',
            'detail' => 'Tuition centre in Rajajinagar, Bengaluru for Classes 8–10 (Karnataka State, CBSE and ICSE) and 1st & 2nd PUC (Science and Commerce).',
            'button_primary' => 'Book a free demo',
            'button_secondary' => 'Find your class',
            'proof_1_title' => 'Small batches, big support',
            'proof_1_text' => 'More room to ask “why?”',
            'proof_2_title' => '10–20+ yrs',
            'proof_2_text' => 'teaching experience of our faculty',
            'note_1_text' => 'Curiosity',
            'note_1_bold' => 'looks good on you!',
            'note_2_text' => 'One step at a time',
            'note_2_bold' => 'you’ve got this.',
            'image' => 'assets/images/hero-students.webp',
            'image_alt' => 'Indian students learning together in a bright, welcoming study space',
        ],
        'play' => [
            'eyebrow' => 'Take a tiny brain break',
            'headline_1' => 'Learning can be',
            'headline_2' => 'a little playful.',
            'intro' => 'Jump into a five-question mini quest across maths, science and logic. No grades—just points for giving it a go.',
            'caption' => 'Questions welcome. Wonder encouraged.',
            'image' => 'assets/images/learning-activity-group.jpg',
            'image_alt' => 'Teacher helping a small group of students with their notebooks at Pranamya Tutorials',
        ],
        'gallery' => [
            ['image' => 'assets/images/CR2.jpeg', 'width' => 1600, 'height' => 1200, 'group' => false, 'title' => 'Learning in Action', 'caption' => 'Every lesson is a step towards a brighter future. With the right guidance and dedication, great things begin in the classroom.', 'alt' => 'Students working at their desks as a teacher offers guidance in a classroom'],
            ['image' => 'assets/images/Nandihills.jpg', 'width' => 1142, 'height' => 872, 'group' => true, 'title' => 'Memories Beyond Classrooms', 'caption' => 'Learning, laughter and unforgettable memories! Celebrating togetherness beyond textbooks and classroom walls.', 'alt' => 'Pranamya Tutorials students and an adult posing beside a Karnataka flag on Nandi Hills'],
            ['image' => 'assets/images/ECR1.jpeg', 'width' => 1600, 'height' => 900, 'group' => false, 'title' => 'A Space to Grow', 'caption' => 'Every great learning journey begins with the right environment. A space designed for curiosity, focus and growth.', 'alt' => 'An empty classroom with rows of desks and chairs ready for a lesson'],
            ['image' => 'assets/images/ECR2.jpeg', 'width' => 1600, 'height' => 900, 'group' => false, 'title' => 'Where Learning Takes Shape', 'caption' => 'Ideas turn into understanding, questions turn into knowledge, and every lesson brings new possibilities.', 'alt' => 'A classroom with benches and lesson material written on the chalkboard'],
            ['image' => 'assets/images/CR3.jpeg', 'width' => 1600, 'height' => 1200, 'group' => true, 'title' => 'Guided by Great Mentors', 'caption' => 'Behind every confident learner is a mentor who inspires, supports and believes in their potential.', 'alt' => 'Students and teachers pose together in front of a classroom chalkboard'],
            ['image' => 'assets/images/CR4.jpeg', 'width' => 1448, 'height' => 1086, 'group' => true, 'title' => 'One Team, Many Dreams', 'caption' => 'Different dreams, one strong community! Celebrating friendship, learning and the spirit of growing together.', 'alt' => 'Students and adults wearing orange attire gather together in a classroom'],
        ],
        'contact' => [
            'phone_primary' => '96865 75508',
            'phone_secondary' => '96203 20309',
            'phone_tertiary' => '90087 35478',
            'whatsapp_number' => '919686575508',
            'email' => 'pranamyatutorials@gmail.com',
            'address' => '#637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010',
        ],
        'courses' => [
            '8' => [
                'tag' => 'CLASS 8 · STATE / CBSE / ICSE',
                'title' => 'A strong start changes everything.',
                'description' => 'Build a happy foundation in Mathematics, Science and Languages. We take each idea step by step, so confidence can grow right alongside curiosity.',
                'points' => ['Concept clarity', 'Chapter-wise tests', 'Homework support'],
            ],
            '9' => [
                'tag' => 'CLASS 9 · STATE / CBSE / ICSE',
                'title' => 'Grow your confidence, one idea at a time.',
                'description' => 'Connect the dots between what you know and what comes next. Thoughtful explanations and regular practice help you feel ready for the year ahead.',
                'points' => ['In-depth subject learning', 'Dedicated doubt solving', 'Weekly tests'],
            ],
            '10' => [
                'tag' => 'CLASS 10 / SSLC · STATE / CBSE / ICSE',
                'title' => 'Make board prep feel more doable.',
                'description' => 'Build a steady study rhythm with chapter practice, model papers and supportive guidance—so you can walk into exam day feeling prepared.',
                'points' => ['Board-focused practice', 'Model papers & blueprints', 'Time-management tips'],
            ],
            '11' => [
                'tag' => '1ST PUC · SCIENCE / COMMERCE',
                'title' => 'A new chapter. A stronger foundation.',
                'description' => 'Get comfortable with the concepts behind your PUC subjects. Learn to apply what you know and practise solving problems with purpose.',
                'points' => ['Science or Commerce', 'Concepts & application', 'Chapter-wise tests'],
            ],
            '12' => [
                'tag' => '2ND PUC · SCIENCE / COMMERCE',
                'title' => 'Keep your goals close. Keep practising.',
                'description' => 'Bring the pieces together with revision, past-paper practice and regular feedback as you prepare for your 2nd PUC board exams.',
                'points' => ['Science or Commerce', 'Past-paper revision', 'Full-length model tests'],
            ],
        ],
        'faculty' => [
            [
                'name' => 'Abhishek M R',
                'designation' => 'Founder & CEO',
                'qualification' => 'M.Com, (Ph.D.)',
                'experience' => '10+ years experience',
                'subjects' => 'Commerce · Class 10, 1st & 2nd PUC',
                'image' => 'assets/images/Abhishek.jpeg',
                'width' => 1254,
                'height' => 1254,
                'alt' => 'Abhishek M R, Founder and CEO of Pranamya Tutorials',
                'bio' => 'Abhishek M R is a Commerce educator with over 10 years of teaching experience. His published profile highlights practical examples and concept-driven learning across Accounting, Business Studies and Economics, helping students build confidence and work toward their academic goals.',
            ],
            [
                'name' => 'Mohammad Rafi',
                'designation' => 'Professor',
                'qualification' => 'M.Sc, B.Ed, K-SET, K-TET',
                'experience' => '10+ years experience',
                'subjects' => 'Science · Physics, Chemistry & General Science',
                'image' => 'assets/images/Rafi.jpg',
                'width' => 800,
                'height' => 824,
                'alt' => 'Mohammad Rafi, Science professor at Pranamya Tutorials',
                'bio' => 'Mohammad Rafi has 10 years of teaching experience. His published profile describes clear, visual explanations of Science concepts, with a focus on helping students understand the ideas behind formulas in Physics, Chemistry and General Science.',
            ],
            [
                'name' => 'Dr. Rajanna S',
                'designation' => 'Professor',
                'qualification' => 'M.A, Ph.D.',
                'experience' => '20+ years experience',
                'subjects' => 'Social Science · History, society & civics',
                'image' => 'assets/images/Rajanna.jpg',
                'width' => 800,
                'height' => 993,
                'alt' => 'Dr. Rajanna S, Social Science professor at Pranamya Tutorials',
                'bio' => 'Dr. Rajanna is an experienced Social Science educator with over 20 years of teaching experience. His published profile emphasizes making history, society and civics clear and relatable, using meaningful examples and critical thinking rather than rote memorization.',
            ],
            [
                'name' => 'Nandini',
                'designation' => 'Professor',
                'qualification' => 'M.Com., (Ph.D)',
                'experience' => '10 years experience',
                'subjects' => 'Statistics',
                'image' => 'assets/images/Nandini.jpg',
                'width' => 800,
                'height' => 1099,
                'alt' => 'Nandini, Statistics professor at Pranamya Tutorials',
                'bio' => 'Nandini has 10 years of teaching experience in Statistics. Her published profile highlights clear, practical explanations, strong fundamentals and analytical thinking to help students apply statistical methods and solve problems with confidence.',
            ],
            [
                'name' => 'Shilpa',
                'designation' => 'Professor',
                'qualification' => 'M.Sc.',
                'experience' => '2 years experience',
                'subjects' => 'Mathematics',
                'image' => 'assets/images/Shilpa.jpg',
                'width' => 800,
                'height' => 1044,
                'alt' => 'Shilpa, Mathematics professor at Pranamya Tutorials',
                'bio' => 'Shilpa is a Mathematics educator with 2 years of teaching experience. Her published profile focuses on strong fundamentals, step-by-step explanations and helping students approach challenging problems with clarity and confidence.',
            ],
        ],
        'lead_gen' => [
            'callback_enabled' => true,
            'callback_button' => 'Free Callback',
            'callback_title' => 'Get a Free Callback & Demo Slot',
            'callback_subtitle' => 'Share your number and class—our Rajajinagar counselor will call you with batch timings and free demo slots.',
            'templates' => [
                ['name' => 'Demo Invite', 'text' => 'Hello {student}, thank you for contacting Pranamya Tutorials, Rajajinagar! We would love to invite you for a free demo class for {course}. What day works best for you?'],
                ['name' => 'Demo Reminder', 'text' => 'Hi {student}, friendly reminder about your free demo class at Pranamya Tutorials (Dr. Rajkumar Road, Rajajinagar) for {course}. See you soon!'],
                ['name' => 'Post-Demo Follow-up', 'text' => 'Hello {student}, hope you enjoyed the demo session at Pranamya Tutorials! Please let us know if you have any questions about {course} batch timings or enrollment.'],
                ['name' => 'New Batch Alert', 'text' => 'Hello {student}, new small-batch admissions (15–20 students) are open for {course} at Pranamya Tutorials, Rajajinagar. Reply to reserve a seat or free trial.'],
            ],
        ],
        'faqs' => [
            ['q' => 'Which classes, boards and PUC streams does Pranamya Tutorials offer?', 'a' => 'Pranamya Tutorials offers tuition in Rajajinagar, Bengaluru for Classes 8–10 under the Karnataka State, CBSE and ICSE boards, plus 1st and 2nd PUC in Science and Commerce.'],
            ['q' => 'Which subjects can students get help with?', 'a' => 'For Classes 8–10, we focus on Mathematics, Science and Languages. PUC students can ask about Science combinations such as PCMB or PCMC, or Commerce subjects including Accountancy, Business Studies, Economics and Statistics.'],
            ['q' => 'Do you offer Class 10 and SSLC exam coaching in Rajajinagar?', 'a' => 'Yes. Class 10 students can get board-focused support, chapter-wise tests, model papers and exam-preparation guidance. Karnataka State Class 10 is also known as SSLC.'],
            ['q' => 'Do you coach 1st PUC and 2nd PUC students?', 'a' => 'Yes. Pranamya Tutorials offers 1st and 2nd PUC coaching for Science and Commerce streams. Contact us to ask about current batches and subject options.'],
            ['q' => 'Can we book a free demo class?', 'a' => 'Yes. Families can contact Pranamya Tutorials to ask about a free demo class and experience the concept-first teaching approach before deciding.'],
            ['q' => 'How big are the batches?', 'a' => 'Our batches are kept small—typically around 15–20 students—so there’s room for personal attention and questions.'],
            ['q' => 'Are study materials and test series included?', 'a' => 'Enrolled students receive structured notes, question banks and exam-practice materials, along with regular tests. Ask our team what is included for the class and batch you’re considering.'],
            ['q' => 'How do parents follow a student’s progress?', 'a' => 'Parents receive progress updates through regular test-score reports, attendance tracking and scheduled parent–teacher meetings.'],
            ['q' => 'Where is Pranamya Tutorials located?', 'a' => 'Pranamya Tutorials is at #637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010.'],
            ['q' => 'What are the class timings and tuition fees?', 'a' => 'Timings and fees can vary by course and batch. Please call 96865 75508 or message us on WhatsApp for current details and available seats.'],
        ],
    ];
}

/** A photo path the website may show: one of its own images or an uploaded photo. */
function pt_is_photo_path($path): bool {
    return is_string($path)
        && preg_match('#^(?:assets/images/[A-Za-z0-9 _.-]+\.(?:jpe?g|png|webp)|uploads/[0-9a-f-]+\.jpg)$#iD', $path) === 1;
}

function pt_clean_text($text, int $max): string {
    $text = is_string($text) ? trim(preg_replace('/\s+/u', ' ', $text) ?? '') : '';
    return preg_match('/^.{0,' . $max . '}/us', $text, $found) ? trim($found[0]) : '';
}

/** Cleans a homepage section ('hero' or 'play'). Blank or invalid fields go back to the original wording and photo. */
function pt_clean_section(string $section, $fields): array {
    $fields = is_array($fields) ? $fields : [];
    $clean = [];
    foreach (pt_default_site_content()[$section] as $key => $default) {
        $value = $key === 'image'
            ? (pt_is_photo_path($fields[$key] ?? null) ? $fields[$key] : '')
            : pt_clean_text($fields[$key] ?? '', 300);
        $clean[$key] = $value !== '' ? $value : $default;
    }
    return $clean;
}

function pt_clean_gallery(array $photos): array {
    $clean = [];
    foreach ($photos as $photo) {
        if (!is_array($photo) || !pt_is_photo_path($photo['image'] ?? null)) {
            continue;
        }
        $title = pt_clean_text($photo['title'] ?? '', 80);
        $alt = pt_clean_text($photo['alt'] ?? '', 200);
        $clean[] = [
            'image'   => $photo['image'],
            'width'   => max(1, (int)($photo['width'] ?? 1600)),
            'height'  => max(1, (int)($photo['height'] ?? 1200)),
            'group'   => !empty($photo['group']),
            'title'   => $title,
            'caption' => pt_clean_text($photo['caption'] ?? '', 300),
            'alt'     => $alt !== '' ? $alt : ($title !== '' ? $title : 'Photo from Pranamya Tutorials'),
        ];
    }
    return $clean;
}

/** Deletes uploaded photos that the old content used and the new content does not. */
function pt_delete_unused_photos(array $old, array $new): void {
    $used = fn(array $c): array => array_merge(array_column($c['gallery'] ?? [], 'image'), [$c['hero']['image'] ?? '', $c['play']['image'] ?? '']);
    foreach (array_unique(array_diff($used($old), $used($new))) as $path) {
        if (preg_match('#^uploads/([0-9a-f-]+\.jpg)$#D', (string)$path, $m) && is_file(PT_UPLOADS_DIR . '/' . $m[1])) {
            unlink(PT_UPLOADS_DIR . '/' . $m[1]);
        }
    }
}

function pt_get_site_content(): array {
    $defaults = pt_default_site_content();
    $saved = pt_read_json(PT_CONTENT_FILE, []);
    if (empty($saved)) {
        return $defaults;
    }
    return [
        'announcement' => array_merge($defaults['announcement'], is_array($saved['announcement'] ?? null) ? $saved['announcement'] : []),
        'hero' => pt_clean_section('hero', $saved['hero'] ?? null),
        'play' => pt_clean_section('play', $saved['play'] ?? null),
        'gallery' => is_array($saved['gallery'] ?? null) && !empty($saved['gallery']) ? $saved['gallery'] : $defaults['gallery'],
        'contact' => array_merge($defaults['contact'], is_array($saved['contact'] ?? null) ? $saved['contact'] : []),
        'courses' => is_array($saved['courses'] ?? null) && !empty($saved['courses']) ? $saved['courses'] : $defaults['courses'],
        'faculty' => is_array($saved['faculty'] ?? null) && !empty($saved['faculty']) ? $saved['faculty'] : $defaults['faculty'],
        'faqs' => is_array($saved['faqs'] ?? null) && !empty($saved['faqs']) ? $saved['faqs'] : $defaults['faqs'],
        'lead_gen' => array_merge($defaults['lead_gen'], is_array($saved['lead_gen'] ?? null) ? $saved['lead_gen'] : []),
        // The website only replaces its built-in faculty and FAQs once this is set.
        'updated_at' => $saved['updated_at'] ?? null,
    ];
}

/** Visitor totals for the dashboard. A device counts once per day. */
function pt_visit_summary(): array {
    $days = pt_read_json(PT_VISITS_FILE, []);
    $summary = ['today' => 0, 'last_7' => 0, 'last_30' => 0, 'views_30' => 0, 'daily' => [], 'pages' => []];
    for ($ago = 0; $ago < 30; $ago++) {
        $time = strtotime("-$ago days");
        $day = $days[date('Y-m-d', $time)] ?? [];
        $visitors = (int)($day['visitors'] ?? 0);
        if ($ago === 0) $summary['today'] = $visitors;
        if ($ago < 7) $summary['last_7'] += $visitors;
        if ($ago < 14) $summary['daily'][] = ['label' => date('D, j M', $time), 'visitors' => $visitors];
        $summary['last_30'] += $visitors;
        $summary['views_30'] += (int)($day['views'] ?? 0);
        foreach ($day['pages'] ?? [] as $page => $views) {
            $summary['pages'][$page] = ($summary['pages'][$page] ?? 0) + $views;
        }
    }
    arsort($summary['pages']);
    return $summary;
}

/** Returns the 10-digit Indian mobile number, or '' if it isn't a valid one. */
function pt_clean_mobile(string $phone): string {
    $digits = preg_replace('/\D+/', '', $phone);
    $digits = preg_replace('/^(?:91|0)(?=\d{10}$)/', '', $digits);
    return preg_match('/^[6-9]\d{9}$/', $digits) ? $digits : '';
}

function pt_normalize_enquiry(array $row): array {
    $allowedStatuses = ['New', 'Contacted', 'Demo Scheduled', 'Enrolled', 'Closed'];
    $status = $row['status'] ?? 'New';
    if (!in_array($status, $allowedStatuses, true)) {
        $status = 'New';
    }
    return [
        'enquiry_id'   => (string)($row['enquiry_id'] ?? ('PT-' . date('Ymd-His') . '-' . random_int(100, 999))),
        'timestamp'    => (string)($row['timestamp'] ?? date('Y-m-d H:i:s')),
        'student_name' => (string)($row['student_name'] ?? ''),
        'parent_name'  => (string)($row['parent_name'] ?? 'N/A'),
        'phone'        => (string)($row['phone'] ?? ''),
        'email'        => (string)($row['email'] ?? 'Not Provided'),
        'course'       => (string)($row['course'] ?? ''),
        'message'      => (string)($row['message'] ?? ''),
        'status'       => $status,
        'notes'        => (string)($row['notes'] ?? ''),
        'source'       => (string)($row['source'] ?? 'Website'),
    ];
}
