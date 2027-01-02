CREATE TABLE administrators (
    id int PRIMARY KEY CHECK (id = 1),
    email varchar(254) NOT NULL,
    passwordHash varchar(256) NOT NULL
);

CREATE TABLE dentists (
    id varchar(50) PRIMARY KEY,
    name varchar(150) NOT NULL, nameAr varchar(150) NOT NULL,
    title varchar(200), titleAr varchar(200),
    specialty varchar(250), specialtyAr varchar(250),
    qualification varchar(250), qualificationAr varchar(250),
    bio text, bioAr text, avatarUrl varchar(2000),
    email varchar(254), phone varchar(30),
    experienceYears int, rating decimal(3,2), reviewsCount int,
    workingDays varchar(250), workingDaysAr varchar(250),
    shiftStart char(5), shiftEnd char(5), slotDurationMinutes int NOT NULL CHECK (slotDurationMinutes BETWEEN 15 AND 480),
    isActive boolean NOT NULL
);

CREATE TABLE shifts (
    dentistId varchar(50) NOT NULL REFERENCES dentists(id),
    weekdayNumber int NOT NULL CHECK (weekdayNumber BETWEEN 1 AND 7),
    closingTime char(5) NOT NULL,
    slotTimes varchar(500) NOT NULL,
    PRIMARY KEY (dentistId, weekdayNumber)
);

CREATE TABLE services (
    id varchar(50) PRIMARY KEY,
    slug varchar(200) NOT NULL UNIQUE,
    name varchar(150) NOT NULL, nameAr varchar(150) NOT NULL,
    category varchar(50) NOT NULL, categoryAr varchar(150),
    description text, descriptionAr text,
    fullDescription text, fullDescriptionAr text,
    price decimal(16,2) NOT NULL CHECK (price >= 0),
    durationMinutes int NOT NULL CHECK (durationMinutes BETWEEN 1 AND 480),
    recoveryDays int NOT NULL CHECK (recoveryDays >= 0),
    imageUrl varchar(2048),
    benefits text, benefitsAr text,
    suitableFor text, suitableForAr text,
    isActive boolean NOT NULL,
    archived boolean NOT NULL DEFAULT false
);

CREATE TABLE patients (
    id varchar(50) PRIMARY KEY,
    firstName varchar(100) NOT NULL, lastName varchar(100) NOT NULL,
    email varchar(254) NOT NULL, phone varchar(30) NOT NULL,
    dateOfBirth date NOT NULL, gender varchar(10) NOT NULL,
    bloodGroup varchar(10), allergies text,
    medicalNotes text, insuranceProvider varchar(250),
    insurancePolicyNo varchar(150), createdAt varchar(35) NOT NULL
);

CREATE TABLE appointments (
    id varchar(50) PRIMARY KEY,
    bookingReference varchar(50) NOT NULL UNIQUE,
    patientId varchar(50) NOT NULL REFERENCES patients(id),
    dentistId varchar(50) NOT NULL REFERENCES dentists(id),
    serviceId varchar(50) NOT NULL REFERENCES services(id),
    serviceName varchar(150) NOT NULL,
    appointmentDate date NOT NULL, timeSlot char(5) NOT NULL,
    durationMinutes int NOT NULL CHECK (durationMinutes BETWEEN 1 AND 480),
    status varchar(15) NOT NULL CHECK (status IN ('Confirmed','Pending','Completed','Cancelled')),
    notes varchar(500), cancellationReason varchar(500),
    isEmergency boolean NOT NULL,
    price decimal(16,2) NOT NULL CHECK (price >= 0),
    createdAt varchar(35) NOT NULL, updatedAt varchar(35) NOT NULL,
    UNIQUE (id, patientId)
);
CREATE INDEX ix_schedule ON appointments(dentistId, appointmentDate, status);
CREATE INDEX ix_chart ON appointments(patientId, appointmentDate);

CREATE TABLE invoices (
    id varchar(50) PRIMARY KEY,
    invoiceNumber varchar(50) NOT NULL UNIQUE,
    patientId varchar(50) NOT NULL REFERENCES patients(id),
    appointmentId varchar(50),
    subtotal decimal(16,2) NOT NULL, taxAmount decimal(16,2) NOT NULL,
    discountAmount decimal(16,2) NOT NULL, insuranceCoverage decimal(16,2) NOT NULL,
    totalAmount decimal(16,2) NOT NULL,
    paidAmount decimal(16,2) NOT NULL, CHECK (paidAmount >= 0 AND paidAmount <= totalAmount),
    paymentStatus varchar(12) NOT NULL,
    paymentMethod varchar(100), dueDate date NOT NULL, issuedDate date NOT NULL, paidDate date,
    FOREIGN KEY (appointmentId, patientId) REFERENCES appointments(id, patientId)
);
CREATE INDEX ix_invoices_patient ON invoices(patientId);
CREATE INDEX ix_invoices_visit ON invoices(appointmentId);

CREATE TABLE invoice_items (
    id varchar(50) PRIMARY KEY,
    invoiceId varchar(50) NOT NULL REFERENCES invoices(id),
    lineNumber int NOT NULL,
    description varchar(500) NOT NULL,
    quantity int NOT NULL CHECK (quantity > 0),
    unitPrice decimal(16,2) NOT NULL CHECK (unitPrice >= 0),
    total decimal(16,2) NOT NULL CHECK (total >= 0),
    UNIQUE (invoiceId, lineNumber)
);

CREATE TABLE payments (
    id varchar(50) PRIMARY KEY,
    invoiceId varchar(50) NOT NULL REFERENCES invoices(id),
    amount decimal(16,2) NOT NULL CHECK (amount > 0),
    paymentMethod varchar(100) NOT NULL,
    recordedAt varchar(35) NOT NULL
);

CREATE TABLE dental_records (
    id varchar(50) PRIMARY KEY,
    patientId varchar(50) NOT NULL REFERENCES patients(id),
    recordedDate date NOT NULL, dentistName varchar(150), toothNumber int,
    diagnosis text, clinicalNotes text, treatmentPerformed text,
    prescriptions text, xrayNote text
);

CREATE TABLE email_log (
    id varchar(50) PRIMARY KEY,
    appointmentId varchar(50) NOT NULL REFERENCES appointments(id),
    recipientEmail varchar(254) NOT NULL, recipientName varchar(201) NOT NULL,
    subject varchar(500) NOT NULL, sentAt varchar(35) NOT NULL,
    status varchar(12) NOT NULL, previewHtml text NOT NULL
);
CREATE INDEX ix_email_visit ON email_log(appointmentId, sentAt);

CREATE TABLE api_sessions (
    tokenHash char(64) PRIMARY KEY,
    isAdmin boolean NOT NULL,
    patientId varchar(50), appointmentId varchar(50),
    expiresAt bigint NOT NULL,
    FOREIGN KEY (appointmentId, patientId) REFERENCES appointments(id, patientId),
    CHECK ((isAdmin AND appointmentId IS NULL AND patientId IS NULL)
        OR (NOT isAdmin AND appointmentId IS NOT NULL AND patientId IS NOT NULL))
);
CREATE INDEX ix_expiration ON api_sessions(expiresAt);
