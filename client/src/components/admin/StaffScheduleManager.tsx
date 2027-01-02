import React, { useState } from 'react';
import { AlertCircle, Check, Loader2, Save, UserRound } from 'lucide-react';
import { ApiError } from '../../services/api';
import { useClinicStore } from '../../store/useClinicStore';
import type { Dentist, Hours, RosterEntry } from '../../types';
import { dayName, hoursOn, rosterEntry, scheduleText, weekdays } from '../../utils/schedule';

function validHours({ start, end }: Hours) {
  return !!start && !!end && start < end;
}

function validDuty(duty: RosterEntry) {
  return validHours({ start: duty.shiftStart, end: duty.shiftEnd })
    && duty.workingDays.every(day => validHours(duty.dailyHours[day]));
}

export const StaffScheduleManager: React.FC<{ dentists: Dentist[] }> = ({ dentists }) => {
  const { addToast, language, saveRoster } = useClinicStore();
  const ar = language === 'ar';
  const [drafts, setDrafts] = useState<Record<string, RosterEntry>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const changes = Object.values(drafts);
  const invalid = changes.some(d => !validDuty(d));

  const edit = (doctor: Dentist, next: RosterEntry) => {
    const updates = { ...drafts };
    const original = rosterEntry(doctor);
    const same = original.shiftStart === next.shiftStart && original.shiftEnd === next.shiftEnd &&
      original.workingDays.length === next.workingDays.length && original.workingDays.every(day =>
        next.dailyHours[day]?.start === original.dailyHours[day].start &&
        next.dailyHours[day]?.end === original.dailyHours[day].end);
    if (same) delete updates[doctor.id];
    else updates[doctor.id] = next;
    setDrafts(updates);
    setError('');
  };

  async function save() {
    if (saving || invalid || !changes.length) return;
    setSaving(true);
    setError('');
    try {
      await saveRoster(changes);
      setDrafts({});
      addToast({
        type: 'success',
        title: ar ? 'تم حفظ المناوبات' : 'Schedule saved',
        message: ar ? 'تم تحديث مواعيد الأطباء والحجز.' : 'Doctor schedules and booking times have been updated.',
      });
    } catch (reason) {
      const conflict = reason instanceof ApiError && reason.status === 409;
      setError(conflict
        ? (ar ? 'التعديل يتعارض مع حجز قائم. غيّر ساعات العمل أو أعد جدولة الحجز أولاً. لم تُحفظ التعديلات.'
          : 'An existing appointment conflicts with these hours. Adjust the hours or reschedule the appointment. No changes were saved.')
        : (ar ? 'تعذّر حفظ المناوبات. راجع الاتصال وحاول مرة أخرى.' : 'Could not save the schedule. Check your connection and try again.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5" aria-busy={saving}>
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{ar ? 'جدول مناوبات الأطباء' : 'Doctor schedules'}</h3>
            <p className="text-xs text-slate-500 mt-1">
              {ar ? 'اختر أيام العمل واضبط ساعات كل يوم بتوقيت القاهرة.' : 'Select working days and set hours for each day in Cairo time.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {changes.length > 0 && <button type="button" disabled={saving}
              onClick={() => { setDrafts({}); setError(''); }}
              className="text-xs font-bold px-3 py-2 text-slate-600 hover:text-dental-700">
              {ar ? 'تراجع عن التعديلات' : 'Discard changes'}
            </button>}
            <button type="button" onClick={save} disabled={saving || invalid || !changes.length}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 disabled:opacity-50 disabled:cursor-not-allowed">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? (ar ? 'جارٍ الحفظ…' : 'Saving…') : (ar ? 'حفظ التعديلات' : 'Save Changes')}
            </button>
          </div>
        </div>
        {(invalid || error) && (
          <p role="alert" className="mt-4 bg-rose-50 text-rose-800 rounded-xl p-3 flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {invalid ? (ar ? 'أدخل وقت البداية والنهاية لكل مناوبة. يجب أن تكون النهاية بعد البداية.' : 'Enter both times. Each shift must end after it starts.') : error}
          </p>
        )}
      </div>

      {dentists.map(doctor => {
        const duty = drafts[doctor.id] ?? rosterEntry(doctor);
        const name = ar && doctor.nameAr ? doctor.nameAr : doctor.name;
        const toggle = (day: string) => {
          const dailyHours = { ...duty.dailyHours };
          if (dailyHours[day]) delete dailyHours[day];
          else dailyHours[day] = doctor.workingDays.includes(day) &&
            duty.shiftStart === doctor.shiftStart && duty.shiftEnd === doctor.shiftEnd
            ? hoursOn(doctor, day) : { start: duty.shiftStart, end: duty.shiftEnd };
          edit(doctor, { ...duty, workingDays: weekdays.filter(d => dailyHours[d]), dailyHours });
        };

        const timeInputs = (hours: Hours, day?: string) => (
          <div className="flex flex-wrap items-end gap-3">
            {(['start', 'end'] as const).map(field => {
              const label = field === 'start' ? (ar ? 'بداية المناوبة' : 'Shift start') : (ar ? 'نهاية المناوبة' : 'Shift end');
              return (
                <label key={field} className="text-xs text-slate-600 font-semibold">
                  {label}
                  <input type="time" required dir="ltr" value={hours[field]} aria-invalid={!validHours(hours)}
                    aria-label={[name, day ? dayName(day, language) : '', label].filter(Boolean).join(' ')}
                    className="mt-1 block p-2 rounded-lg border border-slate-300 text-slate-900 bg-white aria-invalid:border-rose-500"
                    onChange={e => {
                      const next = { ...hours, [field]: e.target.value };
                      if (day) edit(doctor, { ...duty, dailyHours: { ...duty.dailyHours, [day]: next } });
                      else edit(doctor, {
                        ...duty, shiftStart: next.start, shiftEnd: next.end,
                        dailyHours: Object.fromEntries(duty.workingDays.map(d => [d, next])),
                      });
                    }} />
                </label>
              );
            })}
          </div>
        );

        return (
          <fieldset key={doctor.id} disabled={saving} aria-label={name}
            className="min-w-0 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex gap-3 items-start">
                {doctor.avatarUrl
                  ? <img src={doctor.avatarUrl} alt="" className="w-14 h-14 object-cover object-top rounded-2xl" />
                  : <UserRound className="w-14 h-14 p-3 rounded-2xl bg-dental-50 text-dental-600" />}
                <div>
                  <h4 className="font-bold text-slate-900">{name}</h4>
                  <p className="text-xs text-dental-700">{ar ? 'الفاصل بين المواعيد' : 'Slot interval'} · {doctor.slotDurationMinutes} {ar ? 'دقيقة' : 'min'}</p>
                  <p className="whitespace-pre-line mt-2 text-xs text-slate-600 leading-5">{scheduleText(duty, language)}</p>
                </div>
              </div>
              <div>
                {timeInputs({ start: duty.shiftStart, end: duty.shiftEnd })}
                <p className="mt-2 text-xs text-slate-500">
                  {ar ? 'تغيير الساعات هنا يطبّقها على كل الأيام المختارة.' : 'Changing these hours updates all selected days.'}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4 flex flex-wrap gap-2">
              {weekdays.map(day => {
                const active = duty.workingDays.includes(day);
                return <button key={day} type="button" aria-pressed={active} onClick={() => toggle(day)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${active ? 'bg-dental-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {active && <Check className="w-3 h-3" />}{dayName(day, language)}
                </button>;
              })}
            </div>
            {duty.workingDays.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer font-semibold text-dental-700">
                  {ar ? 'تخصيص ساعات كل يوم' : 'Customize hours by day'}
                </summary>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  {duty.workingDays.map(day => (
                    <div key={day} className="bg-slate-50 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
                      <span className="font-bold text-slate-700">{dayName(day, language)}</span>
                      {timeInputs(duty.dailyHours[day], day)}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </fieldset>
        );
      })}
    </div>
  );
};
