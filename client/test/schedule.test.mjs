import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cairoMinute, clinicDate, splitVisits } from '../src/utils/clinicTime.ts';
import { scheduleGroups, scheduleText, rosterEntry } from '../src/utils/schedule.ts';

test('Cairo midnight determines the start of a new day, including summer time and year rollover', () => {
  for (const [instant, expected, due] of [
    ['2026-12-31T21:59:58Z', '2026-12-31T23:59', '2027-01-14'],
    ['2026-12-31T22:01:00Z', '2027-01-01T00:01', '2027-01-15'],
    ['2026-07-01T21:01:00Z', '2026-07-02T00:01', '2026-07-16'],
    ['2028-02-14T22:01:00Z', '2028-02-15T00:01', '2028-02-29'],
  ]) {
    const now = new Date(instant);
    assert.equal(cairoMinute(now), expected);
    assert.equal(clinicDate(14, now), due);
  }
});

test('only future active visits are upcoming, with no change to the recorded status', () => {
  const make = (status, timeSlot, appointmentDate = '2027-01-02') => ({ status, timeSlot, appointmentDate });
  const visits = [
    make('Confirmed', '10:00'), make('Pending', '09:59'), make('Cancelled', '10:30'),
    make('Completed', '10:45'), make('Confirmed', '11:00'), make('Pending', '10:15'),
    make('Confirmed', '21:00', '2027-01-01'), make('Confirmed', '08:00', '2027-01-03'),
  ];
  const { upcoming, history } = splitVisits(visits, '2027-01-02T10:00');
  assert.deepEqual(upcoming, [visits[5], visits[4], visits[7]]);
  assert.deepEqual(history, [visits[3], visits[2], visits[0], visits[1], visits[6]]);
  assert.equal(history[2].status, 'Confirmed');
  assert.equal(history[3].status, 'Pending');
});

test('the weekly roster preserves variable days and shows Arabic and English hours', () => {
  const doctor = rosterEntry({
    id: 'doctor', workingDays: ['Friday','Monday'], shiftStart: '14:00', shiftEnd: '22:00',
    dailyHours: { Friday: { start: '09:30', end: '13:00' } },
  });
  assert.deepEqual(doctor.workingDays, ['Monday', 'Friday']);
  assert.equal(scheduleText(doctor, 'en'), 'Monday · 2:00 PM – 10:00 PM\nFriday · 9:30 AM – 1:00 PM');
  assert.match(scheduleText(doctor, 'ar'), /الجمعة · 9:30 ص إلى 1:00 م/);
  assert.deepEqual(scheduleGroups([{ ...doctor, workingDays: [] }], 'ar'), []);
});

test('clinic hours combine overlapping shifts without filling a midday break', () => {
  const shift = (shiftStart, shiftEnd) => ({ shiftStart, shiftEnd, workingDays: ['Wednesday'] });
  assert.deepEqual(scheduleGroups([shift('15:00','19:00'),shift('09:00','12:00'),shift('17:30','22:00')], 'en'),
    [{ days: 'Wednesday', range: '9:00 AM – 12:00 PM, 3:00 PM – 10:00 PM' }]);
});
