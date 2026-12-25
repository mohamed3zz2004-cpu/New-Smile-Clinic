import React from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { Dentist } from '../../types';
import { Star, Check, ArrowLeft, ArrowRight, Clock, ShieldCheck, UserRound } from 'lucide-react';
import { translations } from '../../i18n/translations';

export const StepDentist: React.FC = () => {
  const { dentists, selectedDentist, setSelectedDentist, setBookingStep, selectedService, language } = useClinicStore();
  const t = translations[language];

  const handleSelectDentist = (dentist: Dentist | null) => {
    setSelectedDentist(dentist);
  };

  const handleContinue = () => {
    if (!selectedDentist && dentists.length > 0) {
      // Default to first doctor if none explicitly selected
      setSelectedDentist(dentists[0]);
    }
    setBookingStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const serviceName = selectedService 
    ? (language === 'ar' && selectedService.nameAr ? selectedService.nameAr : selectedService.name)
    : '';

  return (
    <div className="space-y-6">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">{t.booking.step2Title}</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          {t.booking.step2Sub}
        </p>
      </div>

      {/* Selected Service reminder pill */}
      {selectedService && (
        <div className="max-w-md mx-auto p-3 bg-dental-50/70 border border-dental-200 rounded-xl text-xs text-dental-800 flex items-center justify-between">
          <span>{language === 'ar' ? 'العلاج المختار:' : 'Selected Treatment:'} <strong>{serviceName}</strong></span>
          <button 
            onClick={() => setBookingStep(1)} 
            className="text-dental-600 underline font-semibold hover:text-dental-800"
          >
            {language === 'ar' ? 'تغيير الإجراء' : 'Change'}
          </button>
        </div>
      )}

      {/* Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
        {dentists.map((dentist) => {
          const isSelected = selectedDentist?.id === dentist.id;
          const dentistName = language === 'ar' && dentist.nameAr ? dentist.nameAr : dentist.name;
          const dentistSpecialty = language === 'ar' && dentist.specialtyAr ? dentist.specialtyAr : dentist.specialty;
          const dentistTitle = language === 'ar' && dentist.titleAr ? dentist.titleAr : dentist.title;
          const dentistBio = language === 'ar' && dentist.bioAr ? dentist.bioAr : dentist.bio;
          const isAssistant = dentist.id === 'doc-2' || dentist.id === 'doc-3';

          return (
            <div
              key={dentist.id}
              onClick={() => handleSelectDentist(dentist)}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-dental-50/80 border-dental-600 shadow-md ring-2 ring-dental-400/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                {dentist.avatarUrl && !isAssistant ? (
                  <img
                    src={dentist.avatarUrl}
                    alt={dentistName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md shrink-0 ring-1 ring-slate-100"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-dental-50 via-sky-50 to-dental-100 border-2 border-white shadow-md shrink-0 ring-1 ring-slate-100 flex flex-col items-center justify-center text-dental-700 p-1 text-center">
                    <UserRound className="w-8 h-8 text-dental-600 mb-0.5" />
                    <span className="text-[9px] font-black text-dental-800 leading-tight">
                      {dentist.id === 'doc-3' ? (language === 'ar' ? 'طبيبة مساعدة' : 'Associate') : (language === 'ar' ? 'طبيب مساعد' : 'Associate')}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-1 rtl:space-x-reverse text-amber-500 mb-0.5">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="text-xs font-bold text-slate-800">{dentist.rating}</span>
                    <span className="text-[11px] text-slate-400">({dentist.reviewsCount} {language === 'ar' ? 'تقييم' : 'reviews'})</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 truncate">{dentistName}</h3>
                  <p className="text-xs text-dental-600 font-semibold truncate">{dentistSpecialty}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">{dentistBio}</p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center text-slate-600 text-[11px] font-medium">
                  <Clock className="w-3.5 h-3.5 text-dental-600 mr-1.5 rtl:mr-0 rtl:ml-1.5 shrink-0" />
                  <span className="truncate">
                    {(dentist.id === 'doc-1' || dentist.id === 'dentist-tamer')
                      ? (language === 'ar' ? 'يومياً 4م-10م (اثن/خميس 2م-7م)' : 'Daily 4-10pm (Mon/Thu 2-7pm)')
                      : dentist.id === 'doc-3'
                      ? (language === 'ar' ? 'اثن، أربع، خميس (2-10م) • جمعة (5-9م)' : 'Mon, Wed, Thu (2-10pm) • Fri (5-9pm)')
                      : (language === 'ar' ? 'سبت، أحد، ثلاثاء (5م - 10م)' : 'Sat, Sun, Tue (5-10pm)')
                    }
                  </span>
                </div>

                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition ${
                  isSelected ? 'bg-dental-600 text-white shadow-xs' : 'border border-slate-300'
                }`}>
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div className="max-w-4xl mx-auto pt-4 flex items-center justify-between border-t border-slate-200">
        <button
          onClick={() => setBookingStep(1)}
          className="inline-flex items-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
        >
          {language === 'ar' ? (
            <>
              <ArrowRight className="w-4 h-4 ml-1.5" />
              <span>العودة للخدمات</span>
            </>
          ) : (
            <>
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>Back to Services</span>
            </>
          )}
        </button>

        <button
          onClick={handleContinue}
          className="inline-flex items-center px-6 py-3 rounded-xl bg-dental-600 text-white font-bold text-xs sm:text-sm hover:bg-dental-700 transition shadow-sm"
        >
          <span>{t.booking.nextChooseDateTime}</span>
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
