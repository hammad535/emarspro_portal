create database hr_db;

CREATE USER 'hr_user'@'localhost' IDENTIFIED BY 'StrongP@ssw0rd!';

GRANT ALL PRIVILEGES
  ON hr_db.*
  TO 'hr_user'@'localhost';

FLUSH PRIVILEGES;

use hr_db;


-- job_posts
CREATE TABLE job_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  skills TEXT,
  salary VARCHAR(100),
  status ENUM('Draft','Published') DEFAULT 'Draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- applicants (ATS)
CREATE TABLE applicants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  job_id INT,
  resume_url VARCHAR(255),
  status ENUM('Shortlisted','Interview Scheduled','On-Hold','Rejected','Accepted') DEFAULT 'On-Hold',
  interview_time DATETIME NULL,
  meeting_link VARCHAR(255) NULL,
  hr_comments TEXT,
  interviewer_comments TEXT,
  final_decision ENUM('Shortlisted','Interview Scheduled','On-Hold','Rejected','Accepted'),
  rejection_reason TEXT,
  offer_details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES job_posts(id) ON DELETE SET NULL
);

ALTER TABLE applicants
  ADD COLUMN experience TEXT,
  ADD COLUMN skills TEXT;


CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  department VARCHAR(100),
  position VARCHAR(100),
  hire_date DATE,
  jd_summary TEXT,
  interview_feedback TEXT,
  offer_terms TEXT,
  salary VARCHAR(100),
  review_frequency VARCHAR(50),
  probation_feedback TEXT,
  annual_review TEXT,
  status VARCHAR(20) DEFAULT 'Active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- documents
CREATE TABLE employee_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  url VARCHAR(255) NOT NULL,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20),
  department VARCHAR(100),
  position VARCHAR(100),
  role VARCHAR(50) DEFAULT 'Admin',
  avatar_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO users (name,email,role) VALUES ('Admin','admin@local','Admin');