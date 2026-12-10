CREATE TABLE IF NOT EXISTS student_year_requests (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  current_year TINYINT NOT NULL,
  requested_year TINYINT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  pending_student_id VARCHAR(36) GENERATED ALWAYS AS (CASE WHEN status='pending' THEN student_id ELSE NULL END) STORED,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_by VARCHAR(36) NULL,
  reviewed_at TIMESTAMP NULL,
  UNIQUE KEY one_pending_year_request (pending_student_id),
  CONSTRAINT fk_year_request_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_year_request_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
