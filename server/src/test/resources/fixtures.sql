INSERT INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, bloodGroup, allergies, medicalNotes, insuranceProvider, createdAt)
VALUES ('pat-1', N'تجريبي', '1', 'patient1@example.com', '00000000001', '1988-04-14', 'Male', 'O+', '["Penicillin"]', N'متابعة دورية لتنظيف الجير وتبييض الأسنان بالليزر.', N'النقابة / مباشر', '2026-08-12T10:00:00Z');

INSERT INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, bloodGroup, allergies, medicalNotes, insuranceProvider, createdAt)
VALUES ('pat-2', N'تجريبي', '2', 'patient2@example.com', '00000000002', '1995-11-03', 'Female', 'A+', '[]', N'خطة تجميل أسنان وعدسات فينير إيماكس للفك العلوي.', N'ميتلايف للتأمين', '2026-09-04T14:30:00Z');

INSERT INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, bloodGroup, allergies, medicalNotes, insuranceProvider, createdAt)
VALUES ('pat-3', N'تجريبي', '3', 'patient3@example.com', '00000000003', '1982-07-22', 'Male', 'B+', '["Latex"]', N'زراعة ضرس سفلي رقم 19 مع د. تامر الليثي.', N'تأمين أكسا الطبي', '2026-09-15T09:15:00Z');

INSERT INTO appointments (id, bookingReference, patientId, dentistId, serviceId, serviceName, appointmentDate, timeSlot, durationMinutes, status, notes, isEmergency, price, createdAt, updatedAt)
VALUES ('apt-101', 'APT-2026-1048', 'pat-1', 'doc-1', 'srv-2', N'تبييض الأسنان بالليزر في جلسة واحدة', '2026-09-22', '18:00', 60, 'Confirmed', N'جلسة تبييض أسنان احترافية قبل موعد الزفاف.', '0', 2500, '2026-09-15T11:20:00Z', '2026-09-15T11:20:00Z');

INSERT INTO appointments (id, bookingReference, patientId, dentistId, serviceId, serviceName, appointmentDate, timeSlot, durationMinutes, status, notes, isEmergency, price, createdAt, updatedAt)
VALUES ('apt-102', 'APT-2026-1049', 'pat-2', 'doc-2', 'srv-5', N'حشو العصب وعلاج الجذور بدون ألم', '2026-09-22', '18:30', 50, 'Confirmed', N'علاج وحشو عصب للضرس العلوي.', '0', 1600, '2026-09-14T09:00:00Z', '2026-09-14T09:00:00Z');

INSERT INTO invoices (id, invoiceNumber, patientId, appointmentId, subtotal, taxAmount, discountAmount, insuranceCoverage, totalAmount, paidAmount, paymentStatus, paymentMethod, dueDate, issuedDate, paidDate)
VALUES ('inv-1', 'INV-2026-0042', 'pat-1', 'apt-101', 2500, 0, 200, 0, 2300, 2300, 'Paid', N'نقدي (Cash)', '2026-09-22', '2026-09-15', '2026-09-15');

INSERT INTO invoices (id, invoiceNumber, patientId, appointmentId, subtotal, taxAmount, discountAmount, insuranceCoverage, totalAmount, paidAmount, paymentStatus, paymentMethod, dueDate, issuedDate, paidDate)
VALUES ('inv-2', 'INV-2026-0043', 'pat-2', 'apt-102', 1600, 0, 0, 600, 1000, 500, 'Partial', N'فودافون كاش / إنستاباي', '2026-09-30', '2026-09-14', '2026-09-14');

INSERT INTO invoice_items (id, description, quantity, unitPrice, total, invoiceId, lineNumber)
VALUES ('item-1', N'تبييض الأسنان بالليزر في جلسة واحدة', 1, 2500, 2500, 'inv-1', 0);

INSERT INTO invoice_items (id, description, quantity, unitPrice, total, invoiceId, lineNumber)
VALUES ('item-2', N'علاج وحشو العصب روتاري', 1, 1600, 1600, 'inv-2', 0);

INSERT INTO dental_records (id, patientId, recordedDate, dentistName, toothNumber, diagnosis, clinicalNotes, treatmentPerformed, prescriptions, xrayNote)
VALUES ('rec-1', 'pat-1', '2026-09-15', N'د. تامر الليثي', 30, N'تسوس عميق بالضرس السفلي مع التهاب بسيط بالأنسجة المحيطة', N'تم عمل تنظيف للجير وإزالة الرواسب الكلسية بنجاح بالموجات فوق الصوتية، وتم فحص مينا الأسنان وتحديد موعد جلسة التبييض.', N'تنظيف جير وتلميع أسنان ووضع خطة تبييض.', N'[{"medicine":"مضمضة كلورهيكسيدين 0.12%","dosage":"15 مل","frequency":"مرتين يومياً بعد الوجبات","duration":"7 أيام","instructions":"مضمضة لمدة دقيقة وعدم تناول الطعام بعدها مباشرة لمدة 30 دقيقة."}]', N'أشعة بانوراما رقمية توضح سلامة العظام المحيطة بالأسنان.');
