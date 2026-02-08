-- URL Shortener Database Schema
CREATE DATABASE IF NOT EXISTS urlshortener_db;
USE urlshortener_db;

-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  role ENUM('admin', 'user') DEFAULT 'user',
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- URLs table
CREATE TABLE urls (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  original_url VARCHAR(2048) NOT NULL,
  short_code VARCHAR(10) UNIQUE NOT NULL,
  custom_code VARCHAR(50),
  title VARCHAR(255),
  description TEXT,
  clicks INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  expires_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_short_code (short_code),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at),
  INDEX idx_clicks (clicks),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Click analytics table
CREATE TABLE clicks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  url_id INT NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  referrer VARCHAR(500),
  country VARCHAR(2),
  city VARCHAR(100),
  device_type VARCHAR(20),
  browser VARCHAR(50),
  os VARCHAR(50),
  clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_url_id (url_id),
  INDEX idx_clicked_at (clicked_at),
  INDEX idx_country (country),
  INDEX idx_device_type (device_type),
  FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Admin settings table
CREATE TABLE settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default admin user
INSERT INTO users (username, email, password_hash, first_name, last_name, role) VALUES 
('admin', 'admin@example.com', '$2a$10$rRNvOnTR.5tFAIj72iAGbOoFdvDQJzlf8Z7O7X9X9X9X9X9X9X9X9u', 'Admin', 'User', 'admin');

-- Insert default settings
INSERT INTO settings (setting_key, setting_value) VALUES 
('site_name', 'URL Shortener Pro'),
('default_expiry_days', '365'),
('max_urls_per_user', '1000'),
('enable_analytics', 'true'),
('enable_custom_codes', 'true');

-- Sample data for demo
INSERT INTO urls (user_id, original_url, short_code, title, clicks) VALUES
(1, 'https://www.google.com', 'google1', 'Google Search', 150),
(1, 'https://www.github.com', 'github1', 'GitHub', 89),
(1, 'https://www.stackoverflow.com', 'stack1', 'Stack Overflow', 234);

-- Sample analytics data
INSERT INTO clicks (url_id, ip_address, country, city, device_type, browser, os, clicked_at) VALUES
(1, '192.168.1.100', 'US', 'New York', 'desktop', 'Chrome', 'Windows', NOW() - INTERVAL 1 HOUR),
(1, '192.168.1.101', 'CA', 'Toronto', 'mobile', 'Safari', 'iOS', NOW() - INTERVAL 2 HOUR),
(2, '192.168.1.102', 'UK', 'London', 'desktop', 'Firefox', 'Linux', NOW() - INTERVAL 3 HOUR),
(2, '192.168.1.103', 'DE', 'Berlin', 'tablet', 'Chrome', 'Android', NOW() - INTERVAL 4 HOUR),
(3, '192.168.1.104', 'FR', 'Paris', 'desktop', 'Edge', 'Windows', NOW() - INTERVAL 5 HOUR);