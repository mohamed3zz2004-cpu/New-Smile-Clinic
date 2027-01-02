import type { Appointment } from '../types';

const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

// Match the clinic's ISO date and HH:mm fields regardless of the browser time zone.
export function cairoMinute(now = new Date()) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function clinicDate(daysAhead = 0, now = new Date()) {
  const date = cairoMinute(now).slice(0, 10);
  if (!daysAhead) return date;
  // Add calendar days to the Cairo date, without applying the browser's UTC offset or DST.
  const calendar = new Date(date + 'T00:00:00Z');
  calendar.setUTCDate(calendar.getUTCDate() + daysAhead);
  return calendar.toISOString().slice(0, 10);
}

export function splitVisits(visits: Appointment[], minute: string) {
  const upcoming: Appointment[] = [];
  const history: Appointment[] = [];
  const start = (a: Appointment) => a.appointmentDate + 'T' + a.timeSlot;
  for (const visit of visits) {
    const active = visit.status === 'Pending' || visit.status === 'Confirmed';
    (active && start(visit) > minute ? upcoming : history).push(visit);
  }
  upcoming.sort((a, b) => start(a).localeCompare(start(b)));
  history.sort((a, b) => start(b).localeCompare(start(a)));
  return { upcoming, history };
}
