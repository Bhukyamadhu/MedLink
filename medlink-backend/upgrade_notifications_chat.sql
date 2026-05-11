USE medlink;

ALTER TABLE hospitals
  ADD COLUMN IF NOT EXISTS contact VARCHAR(40) NULL AFTER location,
  ADD COLUMN IF NOT EXISTS profile_image VARCHAR(255) NULL AFTER contact,
  ADD COLUMN IF NOT EXISTS resource_preferences JSON NULL AFTER profile_image,
  ADD COLUMN IF NOT EXISTS notification_preferences JSON NULL AFTER resource_preferences;

ALTER TABLE requests
  MODIFY status ENUM('pending', 'accepted', 'in_use', 'completed', 'rejected') NOT NULL DEFAULT 'pending';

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

ALTER TABLE notifications
  MODIFY type VARCHAR(40) NOT NULL DEFAULT 'system';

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
