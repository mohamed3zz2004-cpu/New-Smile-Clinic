import { clinicDate } from '../../utils/clinicTime';
import React, { useState, useEffect } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { AvailableSlot } from '../../types';
import { api } from '../../services/api';
import { translations } from '../../i18n/translations';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Sun, 
  Sunset, 
  Moon, 
  ArrowLeft, 
  ArrowRight, 
  AlertCircle,
  CheckCircle2,
  Loader2 
} from 'lucide-react';

export const StepDateTime: React.FC = () => {
  const { 
    selectedDentist,
    selectedService, 
    selectedDate, 
    setSelectedDate, 
    selectedTimeSlot, 
    setSelectedTimeSlot, 
    setBookingStep,
    language 
  } = useClinicStore();
  const t = translations[language];

  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState<string | null>(null);

  // Show only the doctor's working days within the next two weeks.
  const availableDates = React.useMemo(() => {
    const dates = [];
    for (let i = 1; i <= 14; i++) {
      const iso = clinicDate(i);
      const d = new Date(iso + 'T12:00:00');
      const day = d.toLocaleDateString('en-US', { weekday: 'long' });
      if (!selectedDentist?.workingDays.includes(day)) continue;
      const dayName = d.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' });
      const monthName = d.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' });
      const dayNumber = d.getDate();
      dates.push({ iso, dayName, monthName, dayNumber, fullDate: d });
    }
    return dates;
  }, [language, selectedDentist]);

  // Default to first date if none selected
  useEffect(() => {
    if (!availableDates.some(item => item.iso === selectedDate)) {
      setSelectedDate(availableDates[0]?.iso ?? '');
      setSelectedTimeSlot('');
    }
  }, [selectedDate, availableDates, setSelectedDate, setSelectedTimeSlot]);

  // Query live slots from API whenever selectedDentist or selectedDate changes
  useEffect(() => {
    if (!selectedDentist || !selectedDate) {
      setSlots([]);
      setLoadingSlots(false);
      return;
    }

    let isMounted = true;
    setLoadingSlots(true);
    setSlotError(null);

    api.getAvailableSlots(selectedDentist.id, selectedDate, selectedService?.durationMinutes)
      .then((data) => {
        if (isMounted) {
          setSlots(data);
          setLoadingSlots(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Error fetching slots:', err);
          setSlotError(err.message || (language === 'ar' ? 'تعذر جلب مواعيد الطبيب' : 'Could not query doctor schedule'));
          setLoadingSlots(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedDentist, selectedDate, selectedService?.durationMinutes, language]);

  const morningSlots = slots.filter((s) => s.period === 'Morning');
  const afternoonSlots = slots.filter((s) => s.period === 'Afternoon');
  const eveningSlots = slots.filter((s) => s.period === 'Evening');

  const handleSelectSlot = (slot: AvailableSlot) => {
    if (!slot.isAvailable) return;
    setSelectedTimeSlot(slot.time);
  };

  const handleContinue = () => {
    if (selectedDate && selectedTimeSlot) {
      setBookingStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const doctorName = selectedDentist
    ? (language === 'ar' && selectedDentist.nameAr ? selectedDentist.nameAr : selectedDentist.name)
    : '';

  return (
    <div className="space-y-6">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">{t.booking.step3Title}</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          {language === 'ar' ? (
            <>مواعيد الحجز المتاحة لحظياً مع <strong className="text-slate-800">{doctorName}</strong></>
          ) : (
            <>Real-time slot availability for <strong className="text-slate-800">{doctorName}</strong>.</>
          )}
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Horizontal Date Picker Carousel */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            {language === 'ar' ? 'أيام ومواعيد الحجز المتاحة (خلال الأسبوعين القادمين)' : 'Available Appointment Dates (Next 14 Days)'}
          </label>
          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
            {availableDates.map((item) => {
              const isSelected = selectedDate === item.iso;
              return (
                <button
                  key={item.iso}
                  type="button"
                  onClick={() => {
                    setSelectedDate(item.iso);
                    setSelectedTimeSlot(''); // Reset slot on date change
                  }}
                  className={`shrink-0 flex flex-col items-center justify-center w-20 py-3 rounded-2xl border-2 transition-all ${
                    isSelected
                      ? 'bg-dental-600 text-white border-dental-600 shadow-md ring-2 ring-dental-400/20'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className={`text-[11px] font-semibold uppercase ${isSelected ? 'text-cyanAccent-200' : 'text-slate-400'}`}>
                    {item.dayName}
                  </span>
                  <span className="text-base font-extrabold mt-0.5">
                    {item.dayNumber}
                  </span>
                  <span className={`text-[10px] font-medium ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                    {item.monthName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Real-time Slot Availability Grid */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <CalendarIcon className="w-5 h-5 text-dental-600" />
              <h3 className="text-base font-bold text-slate-900">
                {selectedDate ? (
                  new Date(selectedDate + 'T00:00:00').toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })
                ) : (
                  language === 'ar' ? 'اليوم المختار' : 'Selected Day'
                )}
              </h3>
            </div>
            
            <div className="flex items-center space-x-4 rtl:space-x-reverse text-xs">
              <span className="flex items-center text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
                {t.booking.availableSlot}
              </span>
              <span className="flex items-center text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
                {t.booking.reservedSlot}
              </span>
            </div>
          </div>

          {/* Loading State */}
          {loadingSlots && (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-slate-500">
              <Loader2 className="w-8 h-8 text-dental-600 animate-spin" />
              <p className="text-xs font-semibold">
                {language === 'ar' ? 'جاري فحص جدول المواعيد وتفادي التعارضات...' : 'Querying live clinic calendar & collision checks...'}
              </p>
            </div>
          )}

          {/* Error / Off-duty State */}
          {!loadingSlots && slotError && (
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-700 text-xs flex items-center space-x-2 rtl:space-x-reverse">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{slotError}</span>
            </div>
          )}

          {/* Slots Available Grid */}
          {!loadingSlots && !slotError && slots.length === 0 && (
            <div className="p-6 text-center text-slate-500 text-xs">
              {language === 'ar' ? 'لا توجد مواعيد متاحة في هذا اليوم. يرجى اختيار تاريخ آخر.' : 'No appointments scheduled for this date. Please pick another date.'}
            </div>
          )}

          {!loadingSlots && !slotError && slots.length > 0 && (
            <div className="space-y-6">
              
              {/* Morning Section */}
              {morningSlots.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-1.5 rtl:space-x-reverse text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>{language === 'ar' ? 'الفترة الصباحية' : 'Morning Consultations'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {morningSlots.map((slot) => {
                      const isSelected = selectedTimeSlot === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.isAvailable}
                          onClick={() => handleSelectSlot(slot)}
                          className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center relative ${
                            isSelected
                              ? 'bg-dental-600 text-white shadow-md ring-2 ring-dental-400/20'
                              : slot.isAvailable
                              ? 'bg-dental-50/70 text-dental-900 border border-dental-200/80 hover:bg-dental-100 hover:border-dental-300'
                              : 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <span dir="ltr">{slot.formattedTime}</span>
                          <span className={`text-[10px] font-normal mt-0.5 ${
                            isSelected ? 'text-cyanAccent-200' : slot.isAvailable ? 'text-emerald-700 font-medium' : 'text-slate-400'
                          }`}>
                            {slot.isAvailable 
                              ? (language === 'ar' ? 'متاح' : 'Available') 
                              : (language === 'ar' ? (slot.reason?.includes('Unavailable') ? 'غير متاح' : 'محجوز') : (slot.reason || 'Booked'))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Afternoon Section */}
              {afternoonSlots.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-1.5 rtl:space-x-reverse text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Sunset className="w-4 h-4 text-dental-500" />
                    <span>{language === 'ar' ? 'فترة بعد الظهر' : 'Afternoon Consultations'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {afternoonSlots.map((slot) => {
                      const isSelected = selectedTimeSlot === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.isAvailable}
                          onClick={() => handleSelectSlot(slot)}
                          className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center relative ${
                            isSelected
                              ? 'bg-dental-600 text-white shadow-md ring-2 ring-dental-400/20'
                              : slot.isAvailable
                              ? 'bg-dental-50/70 text-dental-900 border border-dental-200/80 hover:bg-dental-100 hover:border-dental-300'
                              : 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <span dir="ltr">{slot.formattedTime}</span>
                          <span className={`text-[10px] font-normal mt-0.5 ${
                            isSelected ? 'text-cyanAccent-200' : slot.isAvailable ? 'text-emerald-700 font-medium' : 'text-slate-400'
                          }`}>
                            {slot.isAvailable 
                              ? (language === 'ar' ? 'متاح' : 'Available') 
                              : (language === 'ar' ? (slot.reason?.includes('Unavailable') ? 'غير متاح' : 'محجوز') : (slot.reason || 'Booked'))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Evening Section */}
              {eveningSlots.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-1.5 rtl:space-x-reverse text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Moon className="w-4 h-4 text-indigo-500" />
                    <span>{language === 'ar' ? 'الفترة المسائية' : 'Evening Consultations'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {eveningSlots.map((slot) => {
                      const isSelected = selectedTimeSlot === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.isAvailable}
                          onClick={() => handleSelectSlot(slot)}
                          className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center relative ${
                            isSelected
                              ? 'bg-dental-600 text-white shadow-md ring-2 ring-dental-400/20'
                              : slot.isAvailable
                              ? 'bg-dental-50/70 text-dental-900 border border-dental-200/80 hover:bg-dental-100 hover:border-dental-300'
                              : 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <span dir="ltr">{slot.formattedTime}</span>
                          <span className={`text-[10px] font-normal mt-0.5 ${
                            isSelected ? 'text-cyanAccent-200' : slot.isAvailable ? 'text-emerald-700 font-medium' : 'text-slate-400'
                          }`}>
                            {slot.isAvailable 
                              ? (language === 'ar' ? 'متاح' : 'Available') 
                              : (language === 'ar' ? (slot.reason?.includes('Unavailable') ? 'غير متاح' : 'محجوز') : (slot.reason || 'Booked'))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>

      {/* Navigation Footer */}
      <div className="max-w-4xl mx-auto pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => setBookingStep(2)}
          className="inline-flex items-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
        >
          {language === 'ar' ? (
            <>
              <ArrowRight className="w-4 h-4 ml-1.5" />
              <span>العودة لاختيار الطبيب</span>
            </>
          ) : (
            <>
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>Back to Doctors</span>
            </>
          )}
        </button>

        <button
          onClick={handleContinue}
          disabled={!selectedDate || loadingSlots || !!slotError || !slots.some(s => s.time === selectedTimeSlot && s.isAvailable)}
          className="inline-flex items-center px-6 py-3 rounded-xl bg-dental-600 text-white font-bold text-xs sm:text-sm hover:bg-dental-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
        >
          <span>{t.booking.nextPatientDetails}</span>
          {language === 'ar' ? (
            <ArrowLeft className="w-4 h-4 mr-1.5" />
          ) : (
            <ArrowRight className="w-4 h-4 ml-1.5" />
          )}
        </button>
      </div>
    </div>
  );
};
