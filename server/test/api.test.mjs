import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const email = 'test-admin@example.com';
const password = process.env.TEST_ADMIN_PASSWORD;
const baseUrl = 'http://127.0.0.1:' + process.env.TEST_PORT + '/api/';
assert.ok(password && process.env.TEST_PORT, 'Run the suite through Maven');

async function call(path, expected, token, method = 'GET', body) {
  const res = await fetch(baseUrl + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, expected, method + ' ' + path);
  return expected === 204 ? null : res.json();
}

const saturday = new Date();
saturday.setUTCDate(saturday.getUTCDate() + 13 - saturday.getUTCDay());
const date = saturday.toISOString().slice(0, 10);
const booking = {
  dentistId: 'doc-1', serviceId: 'srv-2', appointmentDate: date, timeSlot: '16:00',
  patient: {
    firstName: '<demo>', lastName: 'User', email: 'patient1@example.com', phone: '00000000000',
    dateOfBirth: '1990-01-01', gender: 'Other',
  },
};

test('public catalog and availability work, private routes require a session', async () => {
  for (const path of ['health', 'services', 'dentists', 'appointments/available-slots?dentistId=doc-1&date=' + date]) {
    await call(path, 200);
  }
  for (const path of ['patients', 'patients/pat-1', 'patients/pat-1/records', 'patients/pat-1/invoices',
    'appointments', 'appointments/apt-101', 'stats', 'auth/credentials', 'invoices', 'notifications/emails']) {
    await call(path, 401);
  }
  await call('notifications/smtp/check', 401, undefined, 'POST');
  await call('auth/credentials', 401, undefined, 'PUT', {});
  await call('services', 401, undefined, 'POST', {});
  await call('services/srv-1', 401, undefined, 'DELETE');
  await call('invoices/inv-2/payment', 401, undefined, 'PATCH', {});
});

test('invalid dates, closed hours, past visits and missing fields are rejected', async () => {
  for (const [extra, code] of [
    [{ appointmentDate: '2027-02-30' }, 400], [{ appointmentDate: '2000-01-01' }, 409],
    [{ timeSlot: '09:00' }, 409], [{ timeSlot: '21:15' }, 409],
    [{ dentistId: 'unknown' }, 404], [{ patient: {} }, 400],
  ]) await call('appointments', code, undefined, 'POST', { ...booking, ...extra });
});

test('each public booking is private even when the same email is entered twice', async () => {
  const { data: first } = await call('appointments', 201, undefined, 'POST', booking);
  const { bookingToken: token, patient, appointment } = first;
  assert.notEqual(patient.id, 'pat-1');
  assert.equal(first.emailStatus, 'simulated');
  const { data: chart } = await call('patients/' + patient.id, 200, token);
  assert.equal(chart.appointments.length, 1);
  assert.equal(chart.invoices.length, 1);
  await call('patients/pat-1', 403, token);
  await call('patients', 403, token);
  await call('stats', 403, token);
  await call('invoices/' + first.invoice.id + '/payment', 403, token, 'PATCH', {});
  const { data: mail } = await call('notifications/resend/' + appointment.id, 200, token, 'POST');
  assert.ok(mail.previewHtml.includes('&lt;demo&gt;'));
  assert.equal(mail.status, 'simulated');
  assert.ok(mail.previewHtml.includes(appointment.bookingReference));
  assert.ok(mail.previewHtml.includes(appointment.timeSlot));
  assert.ok(mail.previewHtml.includes('مدينة السلام'));
  assert.ok(!mail.previewHtml.includes(appointment.serviceName));
  await call('notifications/smtp/check', 403, token, 'POST');
  await call('appointments', 409, undefined, 'POST', booking);
  await call('appointments', 409, undefined, 'POST', { ...booking, timeSlot: '16:45' });
  const { data: slots } = await call('appointments/available-slots?dentistId=doc-1&duration=60&date=' + date, 200);
  assert.equal(slots.find(s => s.time === '16:45').isAvailable, false);
  const { data: second } = await call('appointments', 201, undefined, 'POST', { ...booking, timeSlot: '17:30' });
  assert.notEqual(patient.id, second.patient.id);
  await call('patients/' + second.patient.id, 403, token);
  await call('notifications/resend/' + second.appointment.id, 403, token, 'POST');
  await call('appointments/' + second.appointment.id + '/status', 403, token, 'PATCH', { status: 'Cancelled' });
  const base = 'appointments/' + appointment.id;
  await call(base + '/status', 403, token, 'PATCH', { status: 'Completed' });
  await call(base + '/reschedule', 409, token, 'PATCH', { newDate: date, newTimeSlot: '16:45' });
  await call(base + '/reschedule', 200, token, 'PATCH', { newDate: date, newTimeSlot: '19:00' });
  const { token: admin } = await call('auth/login', 200, null, 'POST', { email, password });
  const history = async () => (await call('notifications/emails', 200, admin)).data.filter(m => m.appointmentId === appointment.id);
  await call(base + '/reschedule', 200, token, 'PATCH', { newDate: date, newTimeSlot: '19:00' });
  const moves = (await history()).filter(m => m.eventType === 'RESCHEDULED');
  assert.equal(moves.length, 1);
  assert.equal(moves[0].recipientEmail, booking.patient.email);
  assert.ok(moves[0].previewHtml.includes('16:00') && moves[0].previewHtml.includes('19:00'));
  await call(base + '/status', 200, token, 'PATCH', { status: 'Cancelled' });
  await call(base + '/status', 200, admin, 'PATCH', { status: 'Cancelled' });
  const cancelled = (await history()).filter(m => m.eventType === 'CANCELLED');
  assert.equal(cancelled.length, 1);
  assert.ok(cancelled[0].previewHtml.includes('تم إلغاء') && cancelled[0].previewHtml.includes('19:00'));
  assert.equal(cancelled[0].status, 'simulated');
  await call('auth/logout', 204, admin, 'POST');
  await call(base + '/reschedule', 403, token, 'PATCH', { newDate: date, newTimeSlot: '19:45' });
});

test('services reject invalid pricing and inactive services cannot be booked', async () => {
  const { token } = await call('auth/login', 200, null, 'POST', { email, password });
  await call('services/srv-1', 400, token, 'PUT', { price: -1 });
  await call('services/srv-1', 400, token, 'PUT', { durationMinutes: 0 });
  await call('services/srv-1', 200, token, 'PUT', { isActive: false });
  await call('services/srv-1', 404);
  await call('appointments', 404, null, 'POST', { ...booking, serviceId: 'srv-1' });
  await call('services/srv-1', 200, token, 'PUT', { isActive: true });
});

test('bilingual catalog, archived services and invoice ownership', async () => {
  const { token } = await call('auth/login', 200, null, 'POST', { email, password });
  const { data: service } = await call('services', 201, token, 'POST', {
    name: 'Follow up', nameAr: 'متابعة', benefitsAr: ['مراجعة'], price: 12.50, durationMinutes: 30,
  });
  const saved = (await call('services/' + service.slug, 200)).data;
  assert.equal(saved.isActive, true);
  assert.equal(saved.nameAr, 'متابعة');
  assert.deepEqual(saved.benefitsAr, ['مراجعة']);
  await call('services/' + service.id, 200, token, 'DELETE');
  await call('services/' + service.id, 404, token);
  const body = {
    patientId: 'pat-1', appointmentId: 'apt-102', dueDate: date,
    items: [{ description: 'متابعة', quantity: 3, unitPrice: 10.10, total: 9999 }],
    taxAmount: 0.30, insuranceCoverage: 1, discountAmount: 0.50,
  };
  await call('invoices', 400, token, 'POST', body);
  body.appointmentId = 'apt-101';
  const { data } = await call('invoices', 201, token, 'POST', body);
  assert.equal(data.items[0].total, 30.30);
  assert.equal(data.totalAmount, 29.10);
  assert.equal((await call('patients/pat-1/records', 200, token)).data[0].toothNumber, 30);
  assert.equal((await call('invoices?patientId=pat-1', 200, token)).summary.totalOutstanding, 29.10);
  await call('auth/logout', 204, token, 'POST');
});

test('only admins can change shifts and an invalid roster rolls back all changes', async () => {
  const { token } = await call('auth/login', 200, null, 'POST', { email, password });
  const path = 'dentists/roster';
  const changed = { id: 'doc-2', workingDays: ['Saturday'], shiftStart: '14:00', shiftEnd: '17:00' };
  const conflict = { ...changed, id: 'doc-1', workingDays: ['Sunday'] };
  await call(path, 401, null, 'PUT', { dentists: [changed] });
  await call(path, 409, token, 'PUT', { dentists: [conflict] });
  await call(path, 400, token, 'PUT', { dentists: [changed, { ...changed, id: 'doc-3', shiftStart: '20:00' }] });
  assert.equal((await call('dentists/doc-2', 200)).data.shiftStart, '17:00');
  await call(path, 200, token, 'PUT', { dentists: [changed] });
  const slots = await call('dentists/doc-2/slots?date=' + date, 200);
  assert.equal(slots.data[0].time, '14:00');
  assert.equal(slots.data[0].isAvailable, true);
  const friday = new Date(saturday);
  friday.setUTCDate(friday.getUTCDate() - 1);
  const days = { ...changed, workingDays: ['Saturday', 'Friday'], dailyHours: {
    Saturday: { start: '14:00', end: '17:00' }, Friday: { start: '09:30', end: '11:00' },
  } };
  const saved = await call(path, 200, token, 'PUT', { dentists: [days] });
  assert.deepEqual(saved.data.find(d => d.id === 'doc-2').dailyHours, days.dailyHours);
  assert.deepEqual((await call('dentists/doc-2', 200)).data.dailyHours, days.dailyHours);
  const fridaySlots = await call('dentists/doc-2/slots?date=' + friday.toISOString().slice(0, 10), 200);
  assert.deepEqual(fridaySlots.data.map(s => s.time), ['09:30', '10:15']);
  await call(path, 400, token, 'PUT', { dentists: [{ ...days, dailyHours: {} }] });
  await call(path, 400, token, 'PUT', { dentists: [{ ...days, dailyHours: {
    ...days.dailyHours, Friday: { start: '16:00', end: '15:00' },
  } }] });
  const doctors = (await call('dentists', 200)).data;
  assert.deepEqual(doctors.find(d => d.id === 'doc-2').dailyHours, days.dailyHours);
  assert.deepEqual(doctors.find(d => d.id === 'doc-1').dailyHours.Monday, { start: '14:00', end: '19:00' });
  await call('auth/logout', 204, token, 'POST');
});

test('admin access, payment validation, account changes and logout', async () => {
  const login = (value, status = 200) => call('auth/login', status, undefined, 'POST', { email, password: value });
  await login(randomUUID(), 401);
  const { token } = await login(password);
  const check = await call('notifications/smtp/check', 200, token, 'POST');
  assert.deepEqual(check.data, { status: 'simulated' });
  const { token: other } = await login(password);
  for (const path of ['auth/credentials', 'patients', 'appointments', 'stats', 'invoices', 'notifications/emails']) {
    await call(path, 200, token);
  }
  for (const [paidAmount, code] of [[0, 400], [10000, 400], [100, 200]]) {
    await call('invoices/inv-2/payment', code, token, 'PATCH', { paidAmount, paymentMethod: 'Cash' });
  }
  const newPassword = randomUUID();
  await call('auth/credentials', 400, token, 'PUT', { newPassword });
  await call('auth/credentials', 403, token, 'PUT', { newPassword, currentPassword: randomUUID() });
  await call('auth/credentials', 200, token, 'PUT', { newPassword, currentPassword: password });
  await call('stats', 401, other);
  await login(password, 401);
  const renewed = await login(newPassword);
  await concurrency(renewed.token);
  await call('auth/logout', 204, token, 'POST');
  await call('patients', 401, token);
});


async function concurrency(token) {
  const simultaneous = async (path, method, body, expected) => {
    const send = () => fetch(baseUrl + path, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
    const results = await Promise.all([send(), send()]);
    assert.deepEqual(results.map(r => r.status).sort(), expected);
    return (await results.find(r => r.ok).json()).data;
  };
  const before = (await call('stats', 200, token)).data;
  const { appointment, invoice } = await simultaneous('appointments', 'POST', {
    ...booking, timeSlot: '19:45', patient: { ...booking.patient, firstName: 'اختبار' },
  }, [201, 409]);
  assert.equal(appointment.patientName, 'اختبار User');
  assert.equal((await call('stats', 200, token)).data.totalPatients, before.totalPatients + 1);
  await simultaneous('invoices/' + invoice.id + '/payment', 'PATCH', {
    paidAmount: invoice.totalAmount, paymentMethod: 'Cash',
  }, [200, 400]);
  const {data: paid} = await call('invoices/' + invoice.invoiceNumber, 200, token);
  assert.equal(paid.paidAmount, invoice.totalAmount);
  assert.equal(paid.paymentStatus, 'Paid');
  await call('notifications/emails/' + appointment.id, 200, token);
  await call('auth/logout', 204, token, 'POST');
}
