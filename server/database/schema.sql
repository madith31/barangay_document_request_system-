-- Barangay Document Request System: tables and relationships
-- One resident has many document requests.
-- One document type has many document requests.

DROP TABLE IF EXISTS document_requests;
DROP TABLE IF EXISTS document_types;
DROP TABLE IF EXISTS residents;

CREATE TABLE residents (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name     VARCHAR(60)  NOT NULL,
  middle_name    VARCHAR(60)  NULL,
  last_name      VARCHAR(60)  NOT NULL,
  birth_date     DATE         NOT NULL,
  sex            ENUM('Male', 'Female') NOT NULL,
  civil_status   ENUM('Single', 'Married', 'Widowed', 'Separated') NOT NULL,
  address        VARCHAR(160) NOT NULL,
  purok          VARCHAR(40)  NOT NULL,
  contact_number VARCHAR(11)  NOT NULL,
  email          VARCHAR(120) NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_residents_name (last_name, first_name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE document_types (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(80)   NOT NULL UNIQUE,
  description     VARCHAR(255)  NOT NULL,
  requirements    VARCHAR(255)  NOT NULL,
  fee             DECIMAL(8, 2) NOT NULL DEFAULT 0,
  processing_days TINYINT UNSIGNED NOT NULL DEFAULT 1,
  is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE document_requests (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_no     VARCHAR(20)   NULL UNIQUE,
  resident_id      INT UNSIGNED  NOT NULL,
  document_type_id INT UNSIGNED  NOT NULL,
  purpose          VARCHAR(160)  NOT NULL,
  copies           TINYINT UNSIGNED NOT NULL DEFAULT 1,
  total_fee        DECIMAL(8, 2) NOT NULL,
  status           ENUM('Pending', 'Processing', 'Ready', 'Released', 'Rejected') NOT NULL DEFAULT 'Pending',
  remarks          VARCHAR(255)  NULL,
  requested_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  released_at      TIMESTAMP     NULL DEFAULT NULL,
  updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_requests_status (status),
  -- RESTRICT: a resident or document type that still has requests cannot be deleted
  CONSTRAINT fk_requests_resident
    FOREIGN KEY (resident_id) REFERENCES residents (id) ON DELETE RESTRICT,
  CONSTRAINT fk_requests_document_type
    FOREIGN KEY (document_type_id) REFERENCES document_types (id) ON DELETE RESTRICT
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
