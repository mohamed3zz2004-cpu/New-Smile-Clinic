import React, { useState } from 'react';
import { Appointment, Dentist, AppointmentStatus } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical
} from 'lucide-react';

interface AppointmentCalendarProps {
  appointments: Appointment[];
  dentists: Dentist[];
}

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  appointments,
  dentists,
}) => {
  const { updateAppointmentStatus, language } = useClinicStore();

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentDateOffset, setCurrentDateOffset] = useState<number>(0);

  // Filter appointments
  const filtered = appointments.filter((apt) => {
    const matchesDoc = selectedDoctorId === 'all' || apt.dentistId === selectedDoctorId;
    const matchesStatus = statusFilter === 'all' || apt.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesDoc && matchesStatus;
  });

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, newStatus);
    } catch (err) {
      console.error(err);
    }
  };

  // Group by appointmentDate
  const groupedByDate = filtered.reduce<Record<string, Appointment[]>>((acc, apt) => {
    acc[apt.appointmentDate] = acc[apt.appointmentDate] || [];
    acc[apt.appointmentDate].push(apt);
    return acc;
  }, {});

  // Sort dates
  const sortedDates = Object.keys(groupedByDate).sort();

  return (
    <div className="space-y-6">
      
      {/* Controls & Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* View Mode Buttons */}
        <div className="flex items-center space-x-1 rtl:space-x-reverse bg-slate-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setViewMode('day')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              viewMode === 'day' ? 'bg-white text-dental-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'ar' ? 'عرض يومي' : 'Day View'}
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              viewMode === 'week' ? 'bg-white text-dental-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'ar' ? 'عرض أسبوعي' : 'Week View'}
          </button>
          <button
            onClick={() => setViewMode('month')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              viewMode === 'month' ? 'bg-white text-dental-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'ar' ? 'عرض شهري' : 'Month View'}
          </button>
        </div>

        {/* Doctor & Status Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="text-xs font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-dental-400"
            >
              <option value="all">{language === 'ar' ? 'جميع أطباء العيادة' : 'All Attending Doctors'}</option>
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {language === 'ar' && d.nameAr ? d.nameAr : d.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-dental-400"
          >
            <option value="all">{language === 'ar' ? 'جميع الحالات' : 'All Booking Statuses'}</option>
            <option value="confirmed">{language === 'ar' ? 'مؤكد' : 'Confirmed'}</option>
            <option value="pending">{language === 'ar' ? 'قيد المراجعة' : 'Pending'}</option>
            <option value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</option>
            <option value="cancelled">{language === 'ar' ? 'ملغي' : 'Cancelled'}</option>
          </select>
        </div>

      </div>

      {/* Appointments Calendar Feed */}
      {sortedDates.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 text-xs">
          {language === 'ar' ? 'لا توجد مواعيد تطابق الفلاتر المحددة.' : 'No scheduled visits found matching the selected filters.'}
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((dateStr) => {
            const dayAppointments = groupedByDate[dateStr];
            const dateObj = new Date(dateStr + 'T00:00:00');
            const dayTitle = dateObj.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div key={dateStr} className="space-y-3">
                {/* Date Header Pill */}
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <CalendarIcon className="w-4 h-4 text-dental-600" />
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight">
                    {dayTitle}
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    {dayAppointments.length} {language === 'ar' ? 'مواعيد' : 'Appointments'}
                  </span>
                </div>

                {/* Day's Grid of Appointments */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dayAppointments.map((apt) => {
                    const isConfirmed = apt.status === 'Confirmed';
                    const isPending = apt.status === 'Pending';
                    const isCompleted = apt.status === 'Completed';
                    const isCancelled = apt.status === 'Cancelled';

                    return (
                      <div
                        key={apt.id}
                        className={`bg-white rounded-2xl p-5 border shadow-xs transition flex flex-col justify-between space-y-3 ${
                          isConfirmed ? 'border-l-4 border-l-emerald-500 border-slate-200' :
                          isPending ? 'border-l-4 border-l-amber-500 border-slate-200' :
                          isCompleted ? 'border-l-4 border-l-blue-500 border-slate-200' :
                          'border-l-4 border-l-rose-400 border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center font-bold text-xs text-slate-900">
                              <Clock className="w-3.5 h-3.5 text-dental-600 mr-1" />
                              {apt.timeSlot}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isConfirmed ? 'badge-confirmed' :
                              isPending ? 'badge-pending' :
                              isCompleted ? 'badge-completed' : 'badge-cancelled'
                            }`}>
                              {apt.status}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-slate-900 leading-tight">
                              {apt.serviceName}
                            </h4>
                            <p className="text-xs text-dental-600 font-semibold mt-0.5">
                              Patient: {apt.patientName}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              Ref: {apt.bookingReference} • Doctor: {apt.dentistName}
                            </p>
                          </div>

                          {apt.notes && (
                            <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              Notes: {apt.notes}
                            </p>
                          )}
                        </div>

                        {/* Status Change Control Actions */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">
                            ${apt.price.toLocaleString()}
                          </span>

                          <div className="flex items-center space-x-1.5">
                            {isPending && (
                              <button
                                onClick={() => handleStatusChange(apt.id, 'Confirmed')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-[11px] transition"
                              >
                                Confirm
                              </button>
                            )}
                            {(isConfirmed || isPending) && (
                              <button
                                onClick={() => handleStatusChange(apt.id, 'Completed')}
                                className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-[11px] transition"
                              >
                                Complete
                              </button>
                            )}
                            {!isCancelled && !isCompleted && (
                              <button
                                onClick={() => handleStatusChange(apt.id, 'Cancelled')}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-[11px] transition"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
