<?php
/**
 * LDC Support — Contact Form Handler
 * Supports both email delivery and SQLite/MySQL database storage
 *
 * Configuration: Edit the constants below for your environment
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// =========================================
// CONFIGURATION — EDIT THESE VALUES
// =========================================

// Email settings
define('CONTACT_EMAIL_TO',      'info@ldcsupport.example');      // <-- Your inbox
define('CONTACT_EMAIL_FROM',    'noreply@ldcsupport.example');   // <-- Must be from your domain
define('CONTACT_EMAIL_SUBJECT', '[LDC Support] New Eligibility Check Request');

// Database settings (SQLite - no setup required)
define('SQLITE_DB_PATH', __DIR__ . '/database/submissions.db');

// MySQL settings (uncomment and configure to use MySQL instead)
// define('MYSQL_HOST', 'localhost');
// define('MYSQL_DB',   'ldc_support');
// define('MYSQL_USER', 'your_user');
// define('MYSQL_PASS', 'your_password');

// Feature toggles
define('ENABLE_EMAIL',       true);   // Send email notification
define('ENABLE_DATABASE',    true);   // Save to database (SQLite or MySQL)
define('DEFAULT_DELIVERY',   'email'); // 'email' or 'database'

// Rate limiting
define('RATE_LIMIT_MAX',     5);      // Max submissions per window per IP
define('RATE_LIMIT_WINDOW',  3600);   // Window in seconds (1 hour)

// =========================================
// END CONFIGURATION
// =========================================

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed.']);
    exit;
}

// Read JSON input
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid request body.']);
    exit;
}

// -----------------------------------------
// Honeypot: bots fill hidden "website" field
// -----------------------------------------
if (!empty(trim((string)($data['website'] ?? '')))) {
    // Pretend success to not tip off bots
    echo json_encode(['success' => true, 'message' => 'Received.']);
    exit;
}

// -----------------------------------------
// Rate limiting per IP (simple file-based)
// -----------------------------------------
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$dbDir = __DIR__ . '/database';
if (!is_dir($dbDir) && !@mkdir($dbDir, 0777, true) && !is_dir($dbDir)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Unable to create storage folder.']);
    exit;
}

$rateFile = $dbDir . '/rate_' . md5($ip) . '.json';
$now = time();
$timestamps = [];

if (is_file($rateFile)) {
    $previous = json_decode(file_get_contents($rateFile), true);
    if (is_array($previous)) {
        $cutoff = $now - RATE_LIMIT_WINDOW;
        foreach ($previous as $ts) {
            if ((int)$ts > $cutoff) {
                $timestamps[] = (int)$ts;
            }
        }
    }
}

if (count($timestamps) >= RATE_LIMIT_MAX) {
    http_response_code(429);
    echo json_encode(['success' => false, 'error' => 'Too many submissions. Please try again later.']);
    exit;
}

$timestamps[] = $now;
file_put_contents($rateFile, json_encode($timestamps));

// -----------------------------------------
// Validate & sanitize input
// -----------------------------------------
$fields = [
    'name'        => FILTER_SANITIZE_SPECIAL_CHARS,
    'email'       => FILTER_SANITIZE_EMAIL,
    'company'     => FILTER_SANITIZE_SPECIAL_CHARS,
    'users'       => FILTER_SANITIZE_SPECIAL_CHARS,
    'service'     => FILTER_SANITIZE_SPECIAL_CHARS,
    'renewal'     => FILTER_SANITIZE_SPECIAL_CHARS,
    'description' => FILTER_SANITIZE_SPECIAL_CHARS,
    'contact_method' => FILTER_SANITIZE_SPECIAL_CHARS,
    'delivery'    => FILTER_SANITIZE_SPECIAL_CHARS,
];

$clean = [];
foreach ($fields as $field => $filter) {
    $clean[$field] = filter_var($data[$field] ?? '', $filter);
}

// Delivery method
$delivery = in_array($clean['delivery'] ?? '', ['email', 'database'], true)
    ? $clean['delivery']
    : DEFAULT_DELIVERY;

// Validation
$errors = [];
if ($clean['name'] === '') $errors[] = 'Name is required.';
if ($clean['email'] === '' || !filter_var($clean['email'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'A valid email address is required.';
}
if ($clean['company'] === '') $errors[] = 'Company name is required.';
if ($clean['users'] === '') $errors[] = 'User count is required.';
if ($clean['service'] === '') $errors[] = 'Service selection is required.';
if ($clean['description'] === '') $errors[] = 'Description is required.';

if ($errors) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => implode(' ', $errors)]);
    exit;
}

// Strip newlines from anything that goes into mail headers (header injection protection)
$safeName  = str_replace(["\r", "\n", "%0a", "%0d"], '', $clean['name']);
$safeEmail = str_replace(["\r", "\n", "%0a", "%0d"], '', $clean['email']);

$sentEmail = false;
$savedDb   = false;

// -----------------------------------------
// 1) Send Email
// -----------------------------------------
if (ENABLE_EMAIL && $delivery === 'email') {
    $headers = [
        'From: ' . CONTACT_EMAIL_FROM,
        'Reply-To: ' . $safeEmail,
        'X-Mailer: PHP/' . phpversion(),
        'Content-Type: text/plain; charset=utf-8',
    ];

    $deliveryLabel = ($clean['delivery'] === 'email') ? 'Email' : 'Database';
$timestamp = date('Y-m-d H:i:s T');

$body = <<<EOT
New Eligibility Check Request — LDC Support

Contact:     {$safeName} ({$safeEmail})
Company:     {$clean['company']} ({$clean['users']})
Service:     {$clean['service']}
GoDaddy:     {$clean['renewal']}
Contact Via: {$clean['contact_method']}

Description:
{$clean['description']}

---
IP: {$ip}
Submitted: {$deliveryLabel}
Timestamp: {$timestamp}
EOT;

    $mailTo = str_replace(["\r", "\n", "%0a", "%0d"], '', CONTACT_EMAIL_TO);
    $subject = str_replace(["\r", "\n", "%0a", "%0d"], '', CONTACT_EMAIL_SUBJECT);

    if (@mail($mailTo, $subject, $body, implode("\r\n", $headers))) {
        $sentEmail = true;
    } else {
        error_log('[LDC Support] mail() failed for submission from ' . $safeEmail);
    }
}

// -----------------------------------------
// 2) Save to Database (SQLite or MySQL)
// -----------------------------------------
if (ENABLE_DATABASE && $delivery === 'database') {
    try {
        // Try MySQL first if configured, otherwise SQLite
        if (defined('MYSQL_HOST') && defined('MYSQL_DB') && defined('MYSQL_USER') && defined('MYSQL_PASS')) {
            $dsn = "mysql:host=" . MYSQL_HOST . ";dbname=" . MYSQL_DB . ";charset=utf8mb4";
            $pdo = new PDO($dsn, MYSQL_USER, MYSQL_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        } else {
            $pdo = new PDO('sqlite:' . SQLITE_DB_PATH);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        }

        // Create table if not exists
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                company TEXT NOT NULL,
                users TEXT NOT NULL,
                service TEXT NOT NULL,
                renewal TEXT,
                description TEXT NOT NULL,
                contact_method TEXT NOT NULL,
                delivery TEXT NOT NULL,
                ip TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ");

        // MySQL uses slightly different syntax
        if (defined('MYSQL_HOST')) {
            $pdo->exec("
                CREATE TABLE IF NOT EXISTS submissions (
                    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL,
                    company VARCHAR(255) NOT NULL,
                    users VARCHAR(100) NOT NULL,
                    service VARCHAR(255) NOT NULL,
                    renewal VARCHAR(255),
                    description TEXT NOT NULL,
                    contact_method VARCHAR(100) NOT NULL,
                    delivery VARCHAR(20) NOT NULL,
                    ip VARCHAR(45),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (id),
                    KEY idx_created_at (created_at),
                    KEY idx_email (email)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            ");
        }

        $stmt = $pdo->prepare("
            INSERT INTO submissions (name, email, company, users, service, renewal, description, contact_method, delivery, ip, created_at)
            VALUES (:name, :email, :company, :users, :service, :renewal, :description, :contact_method, :delivery, :ip, :created_at)
        ");

        $stmt->execute([
            ':name'             => $clean['name'],
            ':email'            => $clean['email'],
            ':company'          => $clean['company'],
            ':users'            => $clean['users'],
            ':service'          => $clean['service'],
            ':renewal'          => $clean['renewal'],
            ':description'      => $clean['description'],
            ':contact_method'   => $clean['contact_method'],
            ':delivery'         => $delivery,
            ':ip'               => $ip,
            ':created_at'       => date('Y-m-d H:i:s'),
        ]);

        $savedDb = true;
    } catch (PDOException $e) {
        error_log('[LDC Support] database error: ' . $e->getMessage());
    }
}

// -----------------------------------------
// Response
// -----------------------------------------
if (($delivery === 'email' && !$sentEmail) || ($delivery === 'database' && !$savedDb)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'We could not process your submission right now. Please email us directly instead.',
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'message' => $delivery === 'email'
        ? 'Thank you! Your request has been sent to our team.'
        : 'Thank you! Your inquiry has been saved securely.',
]);