import React, { useState } from 'react';
import { Dentist } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { 
  Clock, 
  Calendar, 
  UserCheck, 
  Check, 
  AlertCircle, 
  ShieldCheck, 
  Save 
} from 'lucide-react';

interface StaffScheduleManagerProps {
  dentists: Dentist[];
}

export const StaffScheduleManager: React.FC<StaffScheduleManagerProps> = ({ dentists }) => {
  const { addToast, language } = useClinicStore();
  const [dentistList, setDentistList] = useState<Dentist[]>(dentists);

  const daysOfWeek = [
    { key: 'Saturday', labelEn: 'Saturday', labelAr: 'السبت' },
    { key: 'Sunday', labelEn: 'Sunday', labelAr: 'الأحد' },
    { key: 'Monday', labelEn: 'Monday', labelAr: 'الاثنين' },
    { key: 'Tuesday', labelEn: 'Tuesday', labelAr: 'الثلاثاء' },
    { key: 'Wednesday', labelEn: 'Wednesday', labelAr: 'الأربعاء' },
    { key: 'Thursday', labelEn: 'Thursday', labelAr: 'الخميس' },
    { key: 'Friday', labelEn: 'Friday', labelAr: 'الجمعة' },
  ];

  const toggleDay = (dentistId: string, dayKey: string) => {
    setDentistList(
      dentistList.map((d) => {
        if (d.id !== dentistId) return d;
        const exists = d.workingDays.includes(dayKey);
        const nextDays = exists
          ? d.workingDays.filter((wd) => wd !== dayKey)
          : [...d.workingDays, dayKey];
        return { ...d, workingDays: nextDays };
      })
    );
  };

  const handleTimeChange = (dentistId: string, field: 'shiftStart' | 'shiftEnd', value: string) => {
    setDentistList(
      dentistList.map((d) => (d.id === dentistId ? { ...d, [field]: value } : d))
    );
  };

  const handleSaveRoster = () => {
    addToast({
      type: 'success',
      title: language === 'ar' ? 'تم حفظ جدول المناوبات' : 'Duty Rosters Updated',
      message: language === 'ar' ? 'تم تحديث أوقات تواجد الأطباء بالعيادة بنجاح.' : 'Doctor shifts and clinic working hours have been saved successfully.',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'ar' ? 'جدول مناوبات الأطباء وأوقات العمل' : 'Dentist Rosters & Operatory Hours'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'ar' ? 'تحديد أيام وساعات تواجد الدكاترة وفترة الكشف.' : 'Configure clinical shifts, operating days, and appointment slot durations.'}
          </p>
        </div>

        <button
          onClick={handleSaveRoster}
          className="inline-flex items-center px-5 py-2.5 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 transition shadow-sm"
        >
          <Save className="w-4 h-4 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
          <span>{language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Dentists Roster Cards */}
      <div className="space-y-4">
        {dentistList.map((dentist) => {
          const docName = language === 'ar' && dentist.nameAr ? dentist.nameAr : dentist.name;
          const docSpecialty = language === 'ar' && dentist.specialtyAr ? dentist.specialtyAr : dentist.specialty;

          return (
            <div
              key={dentist.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <img
                    src={dentist.avatarUrl}
                    alt={docName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
                  />
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{docName}</h4>
                    <p className="text-xs text-dental-600 font-semibold">{docSpecialty}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {(dentist.id === 'doc-1' || dentist.id === 'dentist-tamer')
                        ? (language === 'ar' ? 'مواعيد العمل: يومياً 4-10م (اثن/خميس 2-7م) - الجمعة إجازة' : 'Shift: Daily 4-10pm (Mon/Thu 2-7pm) - Fri Off')
                        : (language === 'ar' ? 'مواعيد العمل: السبت والأحد والثلاثاء من 5-10م' : 'Shift: Sat, Sun, Tue from 5-10pm')
                      }
                    </p>
                  </div>
                </div>

                {/* Shifts */}
                <div className="flex items-center space-x-3 rtl:space-x-reverse text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">
                      {language === 'ar' ? 'بداية المناوبة' : 'Shift Start'}
                    </label>
                    <input
                      type="time"
                      value={dentist.shiftStart}
                      onChange={(e) => handleTimeChange(dentist.id, 'shiftStart', e.target.value)}
                      className="p-1.5 rounded-lg border border-slate-300 font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">
                      {language === 'ar' ? 'نهاية المناوبة' : 'Shift End'}
                    </label>
                    <input
                      type="time"
                      value={dentist.shiftEnd}
                      onChange={(e) => handleTimeChange(dentist.id, 'shiftEnd', e.target.value)}
                      className="p-1.5 rounded-lg border border-slate-300 font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">
                      {language === 'ar' ? 'مدة الكشف' : 'Slot Time'}
                    </label>
                    <span className="p-2 inline-block rounded-lg bg-slate-100 font-semibold text-slate-800">
                      {dentist.slotDurationMinutes} {language === 'ar' ? 'دقيقة' : 'mins'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Working Days Pill Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {language === 'ar' ? 'أيام التواجد بالعيادة أسبوعياً' : 'Active Weekly Clinic Duty Days'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => {
                    const isActive = dentist.workingDays.includes(day.key);
                    return (
                      <button
                        key={day.key}
                        type="button"
                        onClick={() => toggleDay(dentist.id, day.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1 rtl:space-x-reverse ${
                          isActive
                            ? 'bg-dental-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {isActive && <Check className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />}
                        <span>{language === 'ar' ? day.labelAr : day.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
