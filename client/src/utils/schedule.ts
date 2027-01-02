import type { Dentist, Hours, RosterEntry } from '../types';
import type { Language } from '../i18n/translations';

export const weekdays = [
  'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday',
];
const arabic = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

export function dayName(day: string, lang: Language) {
  return lang === 'ar' ? arabic[weekdays.indexOf(day)] : day;
}

export function hoursOn(dentist: RosterEntry, day: string): Hours {
  return dentist.dailyHours?.[day] ?? { start: dentist.shiftStart, end: dentist.shiftEnd };
}

export function rosterEntry(dentist: Dentist): RosterEntry {
  const { id, shiftStart, shiftEnd } = dentist;
  const workingDays = weekdays.filter(day => dentist.workingDays.includes(day));
  const dailyHours = Object.fromEntries(workingDays.map(day => [day, hoursOn(dentist, day)]));
  return { id, workingDays, shiftStart, shiftEnd, dailyHours };
}

function timeLabel(time: string, lang: Language) {
  if (!time) return '…';
  const [h, m] = time.split(':');
  const hour = Number(h);
  const period = lang === 'ar' ? (hour < 12 ? 'ص' : 'م') : (hour < 12 ? 'AM' : 'PM');
  return `${hour % 12 || 12}:${m} ${period}`;
}

// Merge overlapping shifts, keeping gaps between separate opening periods.
export function rangesForDay(doctors: RosterEntry[], day: string, lang: Language) {
  const shifts = doctors.filter(d => d.workingDays.includes(day))
    .map(d => hoursOn(d, day)).sort((a, b) => a.start.localeCompare(b.start));
  const merged: Hours[] = [];
  for (const shift of shifts) {
    const last = merged[merged.length - 1];
    if (!last || last.end < shift.start) merged.push({ ...shift });
    else if (last.end < shift.end) last.end = shift.end;
  }
  const separator = lang === 'ar' ? ' إلى ' : ' – ';
  return merged.map(s => timeLabel(s.start, lang) + separator + timeLabel(s.end, lang))
    .join(lang === 'ar' ? '، ' : ', ');
}

export function scheduleGroups(doctors: RosterEntry[], lang: Language) {
  const groups = new Map<string, string[]>();
  for (const day of weekdays) {
    const range = rangesForDay(doctors, day, lang);
    if (!range) continue;
    if (!groups.has(range)) groups.set(range, []);
    groups.get(range)!.push(dayName(day, lang));
  }
  return Array.from(groups, ([range, days]) => ({ range, days: days.join(lang === 'ar' ? '، ' : ', ') }));
}

export function scheduleText(doctor: RosterEntry, lang: Language) {
  return scheduleGroups([doctor], lang).map(g => g.days + ' · ' + g.range).join('\n')
    || (lang === 'ar' ? 'لا توجد مناوبات حالياً' : 'No shifts scheduled');
}
