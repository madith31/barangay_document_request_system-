-- Sample data for development and the demo. All people are fictional.
-- Dates are relative to today so the dashboard always looks current.

INSERT INTO residents (id, first_name, middle_name, last_name, birth_date, sex, civil_status, address, purok, contact_number, email) VALUES
  (1, 'Maricel', 'Santos', 'Dela Cruz', '1988-03-14', 'Female', 'Married', '12 Sampaguita St.', 'Purok 1', '09170000037', 'maricel.delacruz@example.com'),
  (2, 'Rodel', 'Garcia', 'Bautista', '1979-11-02', 'Male', 'Married', '45 Rizal St.', 'Purok 2', '09170000074', 'rodel.bautista@example.com'),
  (3, 'Jhoanna', 'Reyes', 'Villanueva', '2003-07-21', 'Female', 'Single', '8 Mabini St.', 'Purok 1', '09170000111', NULL),
  (4, 'Ernesto', NULL, 'Pascual', '1954-01-30', 'Male', 'Widowed', '27 Bonifacio St.', 'Purok 3', '09170000148', 'ernesto.pascual@example.com'),
  (5, 'Kristine', 'Lopez', 'Aquino', '1996-09-09', 'Female', 'Single', '61 Narra St.', 'Purok 4', '09170000185', 'kristine.aquino@example.com'),
  (6, 'Mark Anthony', 'Cruz', 'Ramos', '2001-05-17', 'Male', 'Single', '19 Sampaguita St.', 'Purok 1', '09170000222', NULL),
  (7, 'Lourdes', 'Mendoza', 'Castillo', '1961-12-08', 'Female', 'Married', '3 Ilang-Ilang St.', 'Purok 5', '09170000259', 'lourdes.castillo@example.com'),
  (8, 'Jericho', 'Torres', 'Mercado', '1999-02-25', 'Male', 'Single', '74 Rizal St.', 'Purok 2', '09170000296', 'jericho.mercado@example.com'),
  (9, 'Analyn', 'Flores', 'Domingo', '1985-06-11', 'Female', 'Separated', '33 Mahogany St.', 'Purok 4', '09170000333', NULL),
  (10, 'Benjie', 'Rivera', 'Salazar', '1992-10-19', 'Male', 'Married', '50 Bonifacio St.', 'Purok 3', '09170000370', 'benjie.salazar@example.com'),
  (11, 'Teresita', NULL, 'Navarro', '1949-04-03', 'Female', 'Widowed', '16 Ilang-Ilang St.', 'Purok 5', '09170000407', 'teresita.navarro@example.com'),
  (12, 'Paolo', 'Ocampo', 'Manalo', '2004-08-28', 'Male', 'Single', '22 Mabini St.', 'Purok 1', '09170000444', NULL),
  (13, 'Rowena', 'Aguilar', 'Soriano', '1990-01-15', 'Female', 'Married', '88 Narra St.', 'Purok 4', '09170000481', 'rowena.soriano@example.com'),
  (14, 'Danilo', 'Perez', 'Magno', '1972-07-07', 'Male', 'Married', '5 Rizal St.', 'Purok 2', '09170000518', 'danilo.magno@example.com');

INSERT INTO document_types (id, name, description, requirements, fee, processing_days) VALUES
  (1, 'Barangay Clearance', 'Certifies that a resident has no pending case or complaint in the barangay.', 'Valid ID, community tax certificate (cedula)', 50, 1),
  (2, 'Certificate of Residency', 'Certifies that a person lives in the barangay.', 'Valid ID or proof of address', 30, 1),
  (3, 'Certificate of Indigency', 'Certifies that a resident belongs to a low-income household.', 'Valid ID', 0, 1),
  (4, 'Barangay Business Clearance', 'Required before applying for a business permit at the city or municipal hall.', 'Valid ID, DTI or SEC registration, proof of business address', 300, 3),
  (5, 'First-Time Jobseeker Certificate', 'Certifies that a resident is looking for a first job.', 'Valid ID, signed oath of undertaking', 0, 2);

INSERT INTO document_requests
  (id, reference_no, resident_id, document_type_id, purpose, copies, total_fee, status, remarks, requested_at, released_at)
VALUES
  (1, CONCAT('BR-', YEAR(NOW() - INTERVAL 12 DAY), '-', '0001'), 1, 1, 'Employment requirement', 1, 50, 'Released', NULL, NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 11 DAY),
  (2, CONCAT('BR-', YEAR(NOW() - INTERVAL 11 DAY), '-', '0002'), 4, 3, 'Medical assistance', 2, 0, 'Released', NULL, NOW() - INTERVAL 11 DAY, NOW() - INTERVAL 10 DAY),
  (3, CONCAT('BR-', YEAR(NOW() - INTERVAL 10 DAY), '-', '0003'), 2, 4, 'Sari-sari store permit renewal', 1, 300, 'Released', NULL, NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY),
  (4, CONCAT('BR-', YEAR(NOW() - INTERVAL 9 DAY), '-', '0004'), 3, 5, 'First job application', 1, 0, 'Released', NULL, NOW() - INTERVAL 9 DAY, NOW() - INTERVAL 8 DAY),
  (5, CONCAT('BR-', YEAR(NOW() - INTERVAL 8 DAY), '-', '0005'), 7, 3, 'Burial assistance', 1, 0, 'Rejected', 'Duplicate of an earlier request.', NOW() - INTERVAL 8 DAY, NULL),
  (6, CONCAT('BR-', YEAR(NOW() - INTERVAL 7 DAY), '-', '0006'), 10, 1, 'Motorcycle loan application', 1, 50, 'Released', NULL, NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 6 DAY),
  (7, CONCAT('BR-', YEAR(NOW() - INTERVAL 6 DAY), '-', '0007'), 8, 2, 'Scholarship application', 2, 60, 'Released', NULL, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 5 DAY),
  (8, CONCAT('BR-', YEAR(NOW() - INTERVAL 5 DAY), '-', '0008'), 5, 1, 'Employment requirement', 1, 50, 'Ready', NULL, NOW() - INTERVAL 5 DAY, NULL),
  (9, CONCAT('BR-', YEAR(NOW() - INTERVAL 4 DAY), '-', '0009'), 11, 3, 'Hospital bill assistance', 1, 0, 'Ready', NULL, NOW() - INTERVAL 4 DAY, NULL),
  (10, CONCAT('BR-', YEAR(NOW() - INTERVAL 4 DAY), '-', '0010'), 6, 5, 'First job application', 1, 0, 'Ready', NULL, NOW() - INTERVAL 4 DAY, NULL),
  (11, CONCAT('BR-', YEAR(NOW() - INTERVAL 3 DAY), '-', '0011'), 13, 4, 'New carinderia permit', 1, 300, 'Processing', 'Waiting for proof of business address.', NOW() - INTERVAL 3 DAY, NULL),
  (12, CONCAT('BR-', YEAR(NOW() - INTERVAL 2 DAY), '-', '0012'), 9, 2, 'Passport application', 1, 30, 'Processing', NULL, NOW() - INTERVAL 2 DAY, NULL),
  (13, CONCAT('BR-', YEAR(NOW() - INTERVAL 2 DAY), '-', '0013'), 12, 2, 'School enrollment', 2, 60, 'Processing', NULL, NOW() - INTERVAL 2 DAY, NULL),
  (14, CONCAT('BR-', YEAR(NOW() - INTERVAL 1 DAY), '-', '0014'), 1, 2, 'Bank account opening', 1, 30, 'Pending', NULL, NOW() - INTERVAL 1 DAY, NULL),
  (15, CONCAT('BR-', YEAR(NOW() - INTERVAL 1 DAY), '-', '0015'), 14, 1, 'Postal ID application', 1, 50, 'Pending', NULL, NOW() - INTERVAL 1 DAY, NULL),
  (16, CONCAT('BR-', YEAR(NOW() - INTERVAL 0 DAY), '-', '0016'), 3, 1, 'Employment requirement', 2, 100, 'Pending', NULL, NOW() - INTERVAL 0 DAY, NULL);
