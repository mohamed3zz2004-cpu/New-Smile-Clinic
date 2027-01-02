CREATE TABLE administrators (
    id int PRIMARY KEY CHECK (id = 1),
    email nvarchar(254) NOT NULL,
    passwordHash varchar(256) NOT NULL
);

CREATE TABLE dentists (
    id varchar(50) PRIMARY KEY,
    name nvarchar(150) NOT NULL, nameAr nvarchar(150) NOT NULL,
    title nvarchar(200), titleAr nvarchar(200),
    specialty nvarchar(250), specialtyAr nvarchar(250),
    qualification nvarchar(250), qualificationAr nvarchar(250),
    bio nvarchar(max), bioAr nvarchar(max), avatarUrl nvarchar(2000),
    email nvarchar(254), phone nvarchar(30),
    experienceYears int, rating decimal(3,2), reviewsCount int,
    workingDays nvarchar(250), workingDaysAr nvarchar(250),
    shiftStart char(5), shiftEnd char(5), slotDurationMinutes int NOT NULL CHECK (slotDurationMinutes BETWEEN 15 AND 480),
    isActive bit NOT NULL
);

CREATE TABLE shifts (
    dentistId varchar(50) NOT NULL REFERENCES dentists(id),
    weekdayNumber int NOT NULL CHECK (weekdayNumber BETWEEN 1 AND 7),
    closingTime char(5) NOT NULL,
    slotTimes nvarchar(500) NOT NULL,
    PRIMARY KEY (dentistId, weekdayNumber)
);

CREATE TABLE services (
    id varchar(50) PRIMARY KEY,
    slug nvarchar(200) NOT NULL UNIQUE,
    name nvarchar(150) NOT NULL, nameAr nvarchar(150) NOT NULL,
    category nvarchar(50) NOT NULL, categoryAr nvarchar(150),
    description nvarchar(max), descriptionAr nvarchar(max),
    fullDescription nvarchar(max), fullDescriptionAr nvarchar(max),
    price decimal(16,2) NOT NULL CHECK (price >= 0),
    durationMinutes int NOT NULL CHECK (durationMinutes BETWEEN 1 AND 480),
    recoveryDays int NOT NULL CHECK (recoveryDays >= 0),
    imageUrl nvarchar(2048),
    benefits nvarchar(max), benefitsAr nvarchar(max),
    suitableFor nvarchar(max), suitableForAr nvarchar(max),
    isActive bit NOT NULL,
    archived bit NOT NULL DEFAULT 0
);

CREATE TABLE patients (
    id varchar(50) PRIMARY KEY,
    firstName nvarchar(100) NOT NULL, lastName nvarchar(100) NOT NULL,
    email nvarchar(254) NOT NULL, phone nvarchar(30) NOT NULL,
    dateOfBirth date NOT NULL, gender varchar(10) NOT NULL,
    bloodGroup nvarchar(10), allergies nvarchar(max),
    medicalNotes nvarchar(max), insuranceProvider nvarchar(250),
    insurancePolicyNo nvarchar(150), createdAt varchar(35) NOT NULL
);

CREATE TABLE appointments (
    id varchar(50) PRIMARY KEY,
    bookingReference varchar(50) NOT NULL UNIQUE,
    patientId varchar(50) NOT NULL REFERENCES patients(id),
    dentistId varchar(50) NOT NULL REFERENCES dentists(id),
    serviceId varchar(50) NOT NULL REFERENCES services(id),
    serviceName nvarchar(150) NOT NULL,
    appointmentDate date NOT NULL, timeSlot char(5) NOT NULL,
    durationMinutes int NOT NULL CHECK (durationMinutes BETWEEN 1 AND 480),
    status varchar(15) NOT NULL CHECK (status IN ('Confirmed','Pending','Completed','Cancelled')),
    notes nvarchar(500), cancellationReason nvarchar(500),
    isEmergency bit NOT NULL,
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
    paymentMethod nvarchar(100), dueDate date NOT NULL, issuedDate date NOT NULL, paidDate date,
    FOREIGN KEY (appointmentId, patientId) REFERENCES appointments(id, patientId)
);
CREATE INDEX ix_invoices_patient ON invoices(patientId);
CREATE INDEX ix_invoices_visit ON invoices(appointmentId);

CREATE TABLE invoice_items (
    id varchar(50) PRIMARY KEY,
    invoiceId varchar(50) NOT NULL REFERENCES invoices(id),
    lineNumber int NOT NULL,
    description nvarchar(500) NOT NULL,
    quantity int NOT NULL CHECK (quantity > 0),
    unitPrice decimal(16,2) NOT NULL CHECK (unitPrice >= 0),
    total decimal(16,2) NOT NULL CHECK (total >= 0),
    UNIQUE (invoiceId, lineNumber)
);

CREATE TABLE payments (
    id varchar(50) PRIMARY KEY,
    invoiceId varchar(50) NOT NULL REFERENCES invoices(id),
    amount decimal(16,2) NOT NULL CHECK (amount > 0),
    paymentMethod nvarchar(100) NOT NULL,
    recordedAt varchar(35) NOT NULL
);

CREATE TABLE dental_records (
    id varchar(50) PRIMARY KEY,
    patientId varchar(50) NOT NULL REFERENCES patients(id),
    recordedDate date NOT NULL, dentistName nvarchar(150), toothNumber int,
    diagnosis nvarchar(max), clinicalNotes nvarchar(max), treatmentPerformed nvarchar(max),
    prescriptions nvarchar(max), xrayNote nvarchar(max)
);

CREATE TABLE email_log (
    id varchar(50) PRIMARY KEY,
    appointmentId varchar(50) NOT NULL REFERENCES appointments(id),
    recipientEmail nvarchar(254) NOT NULL, recipientName nvarchar(201) NOT NULL,
    subject nvarchar(500) NOT NULL, sentAt varchar(35) NOT NULL,
    status varchar(12) NOT NULL, previewHtml nvarchar(max) NOT NULL
);
CREATE INDEX ix_email_visit ON email_log(appointmentId, sentAt);

CREATE TABLE api_sessions (
    tokenHash char(64) PRIMARY KEY,
    isAdmin bit NOT NULL,
    patientId varchar(50), appointmentId varchar(50),
    expiresAt bigint NOT NULL,
    FOREIGN KEY (appointmentId, patientId) REFERENCES appointments(id, patientId),
    CHECK ((isAdmin = 1 AND appointmentId IS NULL AND patientId IS NULL)
        OR (isAdmin = 0 AND appointmentId IS NOT NULL AND patientId IS NOT NULL))
);
CREATE INDEX ix_expiration ON api_sessions(expiresAt);
