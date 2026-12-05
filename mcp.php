<?php
/**
 * Minimal Streamable HTTP MCP Endpoint (JSON-RPC 2.0) for Pranamya Tutorials
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$courses = [
    '8'  => ['label' => 'Class 8 (State / CBSE / ICSE)', 'focus' => 'Mathematics, Science and Languages; concept clarity, chapter-wise tests, homework support.'],
    '9'  => ['label' => 'Class 9 (State / CBSE / ICSE)', 'focus' => 'In-depth subject learning, dedicated doubt solving, weekly tests.'],
    '10' => ['label' => 'Class 10 / SSLC (State / CBSE / ICSE)', 'focus' => 'Board-focused practice, model papers & blueprints, time-management guidance.'],
    '11' => ['label' => '1st PUC (Science / Commerce)', 'focus' => 'Concept building and application in Science (PCMB/PCMC) or Commerce, chapter-wise tests.'],
    '12' => ['label' => '2nd PUC (Science / Commerce)', 'focus' => 'Board revision, past-paper practice, full-length model tests, regular feedback.'],
];

$institute = [
    'name' => 'Pranamya Tutorials',
    'address' => '#637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010, Karnataka, India',
    'phones' => ['+91 96865 75508', '+91 96203 20309', '+91 90087 35478'],
    'email' => 'pranamyatutorials@gmail.com',
    'website' => 'https://pranamyatutorials.com/',
    'mapsUrl' => 'https://maps.google.com/?q=637%2FB%2C+1st+K+Block%2C+E+Block%2C+Dr+Rajkumar+Road%2C+2nd+Stage%2C+Rajajinagar%2C+Bengaluru%2C+Karnataka+560010',
    'whatsappDemoUrl' => 'https://wa.me/919686575508?text=Hi%2C%20I%27d%20like%20to%20book%20a%20free%20demo%20at%20Pranamya%20Tutorials.',
];

$faculty = [
    ['name' => 'Abhishek M R', 'role' => 'Founder & CEO', 'qualification' => 'M.Com, (Ph.D.)', 'experience' => '10+ years', 'subjects' => 'Commerce (Class 10, 1st & 2nd PUC)'],
    ['name' => 'Mohammad Rafi', 'role' => 'Professor', 'qualification' => 'M.Sc, B.Ed, K-SET, K-TET', 'experience' => '10+ years', 'subjects' => 'Science (Physics, Chemistry & General Science)'],
    ['name' => 'Dr. Rajanna S', 'role' => 'Professor', 'qualification' => 'M.A, Ph.D.', 'experience' => '20+ years', 'subjects' => 'Social Science (History, society & civics)'],
    ['name' => 'Nandini', 'role' => 'Professor', 'qualification' => 'M.Com., (Ph.D)', 'experience' => '10 years', 'subjects' => 'Statistics'],
    ['name' => 'Shilpa', 'role' => 'Professor', 'qualification' => 'M.Sc.', 'experience' => '2 years', 'subjects' => 'Mathematics'],
];

$faqs = [
    ['q' => 'Which classes, boards and PUC streams does Pranamya Tutorials offer?', 'a' => 'Classes 8–10 under Karnataka State, CBSE and ICSE boards, plus 1st and 2nd PUC in Science and Commerce.'],
    ['q' => 'How big are the batches?', 'a' => 'Batches are kept small—typically around 15–20 students—for personal attention and questions.'],
    ['q' => 'Can we book a free demo class?', 'a' => 'Yes. Families can call +91 96865 75508 or message on WhatsApp to arrange a free demo class.'],
    ['q' => 'Where is Pranamya Tutorials located?', 'a' => '#637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010.'],
];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'name' => 'pranamya-tutorials',
        'version' => '1.0.0',
        'protocolVersion' => '2025-03-26',
        'serverCard' => 'https://pranamyatutorials.com/.well-known/mcp/server-card.json',
        'status' => 'ready',
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents('php://input');
$req = json_decode($raw, true);
if (!is_array($req) || !isset($req['method'])) {
    http_response_code(400);
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Invalid JSON-RPC request']]);
    exit;
}

$id = $req['id'] ?? null;
$method = $req['method'];
$params = $req['params'] ?? [];

$tools = [
    [
        'name' => 'list_courses',
        'description' => 'List coaching courses offered at Pranamya Tutorials for Classes 8–10 (State, CBSE, ICSE) and 1st & 2nd PUC (Science & Commerce).',
        'inputSchema' => ['type' => 'object', 'properties' => ['classKey' => ['type' => 'string', 'enum' => ['8', '9', '10', '11', '12']]]],
    ],
    [
        'name' => 'get_institute_details',
        'description' => 'Return Pranamya Tutorials address, contact phone numbers, email, and Google Maps link.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[]],
    ],
    [
        'name' => 'list_faculty',
        'description' => 'Return published faculty and mentor profiles at Pranamya Tutorials.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[]],
    ],
    [
        'name' => 'get_faqs',
        'description' => 'Return frequently asked questions and answers about Pranamya Tutorials.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[]],
    ],
];

$resources = [
    ['uri' => 'https://pranamyatutorials.com/llms.txt', 'name' => 'llms.txt', 'mimeType' => 'text/plain'],
    ['uri' => 'https://pranamyatutorials.com/index.md', 'name' => 'homepage-markdown', 'mimeType' => 'text/markdown'],
];

$result = null;
switch ($method) {
    case 'initialize':
        $result = [
            'protocolVersion' => '2025-03-26',
            'capabilities' => ['tools' => ['listChanged' => false], 'resources' => ['subscribe' => false, 'listChanged' => false]],
            'serverInfo' => ['name' => 'pranamya-tutorials', 'version' => '1.0.0'],
        ];
        break;
    case 'notifications/initialized':
        http_response_code(202);
        exit;
    case 'ping':
        $result = (object)[];
        break;
    case 'tools/list':
        $result = ['tools' => $tools];
        break;
    case 'tools/call':
        $toolName = $params['name'] ?? '';
        $args = $params['arguments'] ?? [];
        if ($toolName === 'list_courses') {
            $key = isset($args['classKey']) ? (string)$args['classKey'] : null;
            $payload = ($key && isset($courses[$key])) ? [$key => $courses[$key]] : $courses;
            $result = ['content' => [['type' => 'text', 'text' => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]];
        } elseif ($toolName === 'get_institute_details') {
            $result = ['content' => [['type' => 'text', 'text' => json_encode($institute, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]];
        } elseif ($toolName === 'list_faculty') {
            $result = ['content' => [['type' => 'text', 'text' => json_encode($faculty, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]];
        } elseif ($toolName === 'get_faqs') {
            $result = ['content' => [['type' => 'text', 'text' => json_encode($faqs, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]];
        } else {
            echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Unknown tool']]);
            exit;
        }
        break;
    case 'resources/list':
        $result = ['resources' => $resources];
        break;
    case 'resources/read':
        $uri = $params['uri'] ?? '';
        if ($uri === 'https://pranamyatutorials.com/llms.txt') {
            $result = ['contents' => [['uri' => $uri, 'mimeType' => 'text/plain', 'text' => file_get_contents(__DIR__ . '/llms.txt')]]];
        } elseif ($uri === 'https://pranamyatutorials.com/index.md') {
            $result = ['contents' => [['uri' => $uri, 'mimeType' => 'text/markdown', 'text' => file_get_contents(__DIR__ . '/index.md')]]];
        } else {
            echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32602, 'message' => 'Resource not found']]);
            exit;
        }
        break;
    default:
        echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => -32601, 'message' => 'Method not found']]);
        exit;
}

echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
