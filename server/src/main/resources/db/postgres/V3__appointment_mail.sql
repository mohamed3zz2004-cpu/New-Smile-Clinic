ALTER TABLE email_log ADD eventType varchar(20) DEFAULT 'CONFIRMATION' NOT NULL;

CREATE TABLE appointment_mail (
    appointmentId varchar(50) NOT NULL REFERENCES appointments(id),
    eventType varchar(20) NOT NULL CHECK (eventType IN ('REMINDER','RESCHEDULED','CANCELLED')),
    dueAt bigint NOT NULL,
    attempts int NOT NULL DEFAULT 0,
    previousDate date,
    previousTime char(5),
    PRIMARY KEY (appointmentId,eventType)
);
CREATE INDEX ix_mail_due ON appointment_mail(dueAt);

-- Existing visits are evaluated in Java using the same Cairo rules as new bookings.
INSERT INTO appointment_mail (appointmentId,eventType,dueAt)
SELECT id,'REMINDER',0 FROM appointments WHERE status IN ('Confirmed','Pending');
