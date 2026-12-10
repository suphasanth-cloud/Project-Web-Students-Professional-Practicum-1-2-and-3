CREATE TABLE IF NOT EXISTS student_practicum_terms (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  semester_id VARCHAR(36) NOT NULL,
  academic_year_level TINYINT NOT NULL CHECK (academic_year_level BETWEEN 1 AND 4),
  practicum_level TINYINT NOT NULL CHECK (practicum_level BETWEEN 1 AND 3),
  result ENUM('in_progress','pass','fail') NOT NULL DEFAULT 'in_progress',
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_by VARCHAR(36) NULL,
  reviewed_at TIMESTAMP NULL,
  UNIQUE KEY unique_student_term (student_id, semester_id),
  CONSTRAINT fk_practicum_term_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_practicum_term_semester FOREIGN KEY (semester_id) REFERENCES academic_semesters(id) ON DELETE RESTRICT,
  CONSTRAINT fk_practicum_term_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
