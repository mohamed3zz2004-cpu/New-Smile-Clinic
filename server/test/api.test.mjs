import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';

// Run a copy so tests cannot read or overwrite the clinic's account.
mkdirSync('.local', { recursive: true });
const fixture = mkdtempSync('.local/api-test-');
cpSync('dist', fixture + '/dist', { recursive: true });
const email = 'test-admin@example.com';
const password = randomUUID();
Object.assign(process.env, {
  ADMIN_EMAIL: email, ADMIN_PASSWORD: password, SMTP_HOST: '', SMTP_PASS: '', SMTP_USER: '',
  DOTENV_CONFIG_PATH: fixture + '/.env',
});
const { default: app } = await import(pathToFileURL(fixture + '/dist/app.js'));
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
after(() => {
  server.close();
  rmSync(fixture, { recursive: true, force: true });
});

async function call(path, expected, token, method = 'GET', body) {
  const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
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
  await call(base + '/status', 200, token, 'PATCH', { status: 'Cancelled' });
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

test('admin access, payment validation, account changes and logout', async () => {
  const login = (value, status = 200) => call('auth/login', status, undefined, 'POST', { email, password: value });
  await login(randomUUID(), 401);
  const { token } = await login(password);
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
  assert.ok(!readFileSync(fixture + '/.local/admin.json', 'utf8').includes(newPassword));
  await call('stats', 401, other);
  await login(password, 401);
  await login(newPassword);
  await call('auth/logout', 204, token, 'POST');
  await call('patients', 401, token);
});
