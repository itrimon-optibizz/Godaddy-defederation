-- database.sql
-- MySQL schema for LDC Support contact form submissions
-- Import this into your MySQL database (e.g., via phpMyAdmin on GoDaddy cPanel)
-- Then update php/contact.php with your MySQL credentials and uncomment the MySQL section

CREATE TABLE IF NOT EXISTS `submissions` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `company` VARCHAR(255) NOT NULL,
    `users` VARCHAR(100) NOT NULL,
    `service` VARCHAR(255) NOT NULL,
    `renewal` VARCHAR(255) DEFAULT NULL,
    `description` TEXT NOT NULL,
    `contact_method` VARCHAR(100) NOT NULL,
    `delivery` VARCHAR(20) NOT NULL DEFAULT 'email',
    `ip` VARCHAR(45) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_created_at` (`created_at`),
    KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Example queries:

-- View recent submissions
-- SELECT `id`, `name`, `email`, `company`, `service`, `users`, `delivery`, `created_at`
-- FROM `submissions`
-- ORDER BY `created_at` DESC
-- LIMIT 20;

-- Count by delivery method
-- SELECT `delivery`, COUNT(*) as `count`
-- FROM `submissions`
-- GROUP BY `delivery`;

-- Count by service type
-- SELECT `service`, COUNT(*) as `count`
-- FROM `submissions`
-- GROUP BY `service`
-- ORDER BY `count` DESC;