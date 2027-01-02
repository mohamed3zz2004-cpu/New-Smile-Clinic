import React from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { scheduleGroups } from '../../utils/schedule';

export function ClinicHours({ compact = false }: { compact?: boolean }) {
  const { dentists, language } = useClinicStore();
  const groups = scheduleGroups(dentists, language);
  if (!groups.length) return <p>{language === 'ar' ? 'لا توجد مناوبات حالياً' : 'No shifts scheduled'}</p>;
  return (
    <ul className="space-y-2 text-xs sm:text-sm">
      {groups.map(({ days, range }) => (
        <li key={range} className={`flex flex-wrap justify-between gap-x-3 gap-y-1 ${compact ? '' : 'border-b border-slate-200 py-2'}`}>
          <span>{days}</span>
          <span className={compact ? 'font-bold text-cyanAccent-300' : 'font-bold text-dental-800'}>{range}</span>
        </li>
      ))}
    </ul>
  );
}
