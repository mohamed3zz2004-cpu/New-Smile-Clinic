import React from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { StepService } from './StepService';
import { StepDentist } from './StepDentist';
import { StepDateTime } from './StepDateTime';
import { StepPatientDetails } from './StepPatientDetails';
import { StepConfirmation } from './StepConfirmation';
import { translations } from '../../i18n/translations';
import { 
  Sparkles, 
  Calendar, 
  User, 
  CheckCircle, 
  Stethoscope, 
  ArrowLeft,
  ArrowRight 
} from 'lucide-react';

export const BookingWizard: React.FC = () => {
  const { bookingStep, setBookingStep, setActiveView, language } = useClinicStore();
  const t = translations[language];

  const steps = [
    { num: 1, label: t.booking.step1, icon: Sparkles },
    { num: 2, label: t.booking.step2, icon: Stethoscope },
    { num: 3, label: t.booking.step3, icon: Calendar },
    { num: 4, label: t.booking.step4, icon: User },
    { num: 5, label: t.booking.step5, icon: CheckCircle },
  ];

  return (
    <section className="py-12 bg-slate-50 min-h-[calc(100vh-140px)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header & Back to Home */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-200">
          <button
            onClick={() => setActiveView('landing')}
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-dental-600 transition"
          >
            {language === 'ar' ? (
              <>
                <ArrowRight className="w-4 h-4 ml-1.5" />
                <span>{t.booking.backToHome}</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                <span>{t.booking.backToHome}</span>
              </>
            )}
          </button>

          <div className="flex items-center space-x-2 rtl:space-x-reverse text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-700">{t.booking.liveScheduling}</span>
          </div>
        </div>

        {/* Stepper Progress Bar */}
        <div className="py-8">
          <div className="relative">
            {/* Background Line */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 z-0" />
            
            {/* Active Line */}
            <div 
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-dental-600 to-cyanAccent-500 -translate-y-1/2 z-0 transition-all duration-300 rtl:right-0 rtl:left-auto"
              style={{ width: `${((bookingStep - 1) / (steps.length - 1)) * 100}%` }}
            />

            {/* Step Nodes */}
            <div className="relative z-10 flex justify-between">
              {steps.map((step) => {
                const isCompleted = bookingStep > step.num;
                const isCurrent = bookingStep === step.num;
                const Icon = step.icon;

                return (
                  <div key={step.num} className="flex flex-col items-center">
                    <button
                      type="button"
                      disabled={bookingStep < step.num || bookingStep === 5}
                      onClick={() => setBookingStep(step.num)}
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isCompleted
                          ? 'bg-dental-600 text-white shadow-md'
                          : isCurrent
                          ? 'bg-white text-dental-600 border-2 border-dental-600 shadow-lg ring-4 ring-dental-100'
                          : 'bg-white text-slate-400 border border-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <span className={`text-[11px] font-semibold mt-2 hidden sm:block ${
                      isCurrent ? 'text-dental-700 font-bold' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step Content Container */}
        <div className="pt-4">
          {bookingStep === 1 && <StepService />}
          {bookingStep === 2 && <StepDentist />}
          {bookingStep === 3 && <StepDateTime />}
          {bookingStep === 4 && <StepPatientDetails />}
          {bookingStep === 5 && <StepConfirmation />}
        </div>

      </div>
    </section>
  );
};
