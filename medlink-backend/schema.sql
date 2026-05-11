CREATE DATABASE IF NOT EXISTS medlink
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE medlink;

CREATE TABLE IF NOT EXISTS hospitals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  location VARCHAR(120) NOT NULL,
  contact VARCHAR(40) NULL,
  profile_image VARCHAR(255) NULL,
  resource_preferences JSON NULL,
  notification_preferences JSON NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS resources (
  hospital_id INT UNSIGNED PRIMARY KEY,
  icu_beds INT UNSIGNED NOT NULL DEFAULT 0,
  oxygen INT UNSIGNED NOT NULL DEFAULT 0,
  ventilators INT UNSIGNED NOT NULL DEFAULT 0,
  blood_units INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_hospital
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  from_hospital INT UNSIGNED NOT NULL,
  to_hospital INT UNSIGNED NOT NULL,
  resource_type ENUM('icu_beds', 'oxygen', 'ventilators', 'blood_units') NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  status ENUM('pending', 'accepted', 'in_use', 'completed', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_requests_from_hospital
    FOREIGN KEY (from_hospital) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_requests_to_hospital
    FOREIGN KEY (to_hospital) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_requests_not_self
    CHECK (from_hospital <> to_hospital),
  INDEX idx_requests_from (from_hospital),
  INDEX idx_requests_to (to_hospital),
  INDEX idx_requests_status (status),
  INDEX idx_requests_resource_type (resource_type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT UNSIGNED NOT NULL,
  message VARCHAR(255) NOT NULL,
  type VARCHAR(40) NOT NULL DEFAULT 'system',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_hospital
    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  INDEX idx_notifications_hospital_read (hospital_id, is_read),
  INDEX idx_notifications_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS request_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_id INT UNSIGNED NOT NULL,
  sender_hospital_id INT UNSIGNED NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_request_messages_request
    FOREIGN KEY (request_id) REFERENCES requests(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_request_messages_sender
    FOREIGN KEY (sender_hospital_id) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  INDEX idx_request_messages_request (request_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sender_id INT UNSIGNED NOT NULL,
  receiver_id INT UNSIGNED NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_sender
    FOREIGN KEY (sender_id) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_messages_receiver
    FOREIGN KEY (receiver_id) REFERENCES hospitals(id)
    ON DELETE CASCADE,
  INDEX idx_messages_pair (sender_id, receiver_id, created_at),
  INDEX idx_messages_receiver_read (receiver_id, is_read)
) ENGINE=InnoDB;
