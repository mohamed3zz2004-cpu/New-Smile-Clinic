import { scheduleText } from '../../utils/schedule';
import React from 'react';
import { 
  Calendar, 
  Sparkles, 
  CheckCircle, 
  Star, 
  ArrowRight, 
  PhoneCall, 
  Clock, 
  Award 
} from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

export const Hero: React.FC = () => {
  const { setActiveView, resetBooking, language, dentists } = useClinicStore();
  const featured = dentists.find(doctor => doctor.id === 'doc-1');
  const t = translations[language];

  const handleBookNow = () => {
    resetBooking();
    setActiveView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-dental-50/70 via-white to-slate-50 pt-10 pb-20 lg:pt-16 lg:pb-28">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyanAccent-100/40 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-80 h-80 bg-dental-200/30 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-7">
            
            {/* Top Eyebrow Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-dental-100/80 border border-dental-200 text-dental-800 text-xs font-semibold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-dental-600 mr-1.5 ml-1.5" />
              <span>{t.hero.eyebrow}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.25]">
              {t.hero.titlePart1}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-dental-600 via-dental-500 to-cyanAccent-600">
                {t.hero.titleHighlight}
              </span>{' '}
              {t.hero.titlePart2}
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                onClick={handleBookNow}
                className="inline-flex items-center justify-center px-6 py-4 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-dental-600 via-dental-500 to-cyanAccent-600 rounded-2xl shadow-lg shadow-dental-500/30 hover:from-dental-700 hover:to-cyanAccent-700 active:scale-[0.99] transition-all group"
              >
                <Calendar className="w-5 h-5 mr-2 ml-2" />
                <span>{t.hero.bookNow}</span>
                <ArrowRight className="w-4 h-4 mr-2 ml-2 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleScrollToServices}
                className="inline-flex items-center justify-center px-6 py-4 text-sm sm:text-base font-bold text-slate-700 bg-white border border-slate-300 rounded-2xl shadow-xs hover:bg-slate-50 hover:border-slate-400 transition"
              >
                <span>{t.hero.explorePricing}</span>
              </button>
            </div>

            {/* Emergency Walk-In Note */}
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600 pt-1">
              <Clock className="w-4 h-4 text-amber-500 mr-1.5 ml-1.5 shrink-0" />
              <span>{t.hero.emergencyNote}</span>
            </div>

            {/* Key Clinical Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-6 border-t border-slate-200">
              <div className="p-3.5 bg-white/80 rounded-2xl border border-slate-100 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-dental-700">{t.hero.stat1Number}</p>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.hero.stat1Label}</p>
              </div>
              <div className="p-3.5 bg-white/80 rounded-2xl border border-slate-100 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-dental-700">{t.hero.stat2Number}</p>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.hero.stat2Label}</p>
              </div>
              <div className="p-3.5 bg-white/80 rounded-2xl border border-slate-100 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-dental-700">{t.hero.stat3Number}</p>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.hero.stat3Label}</p>
              </div>
              <div className="p-3.5 bg-white/80 rounded-2xl border border-slate-100 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-dental-700">{t.hero.stat4Number}</p>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.hero.stat4Label}</p>
              </div>
            </div>

          </div>

          {/* Right Hero Visual Column: Featuring Dr. Tamer El Leithy */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Doctor Portrait Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                <img
                  src="/images/dr-tamer.jpg"
                  alt="Dr. Tamer El Leithy"
                  className="w-full h-[470px] object-cover object-top transform hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                
                {/* Overlay Doctor Info */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="flex items-center space-x-2 mb-1.5 gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-dental-500 text-[11px] font-black uppercase tracking-wider">
                      {language === 'ar' ? 'خبرة 20 سنة' : '20 Years Exp.'}
                    </span>
                    <span className="text-xs text-slate-300 font-medium">
                      {language === 'ar' ? 'استشاري طب وجراحة الأسنان' : 'Senior Dental Consultant'}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold">
                    {language === 'ar' ? 'د. تامر الليثي' : 'Dr. Tamer El Leithy'}
                  </h3>
                  <p className="text-xs text-slate-200 mt-1 whitespace-pre-line leading-5">
                    {featured && scheduleText(featured, language)}
                  </p>
                </div>
              </div>

              {/* Floating Badge 1: Real-time Slot Available */}
              <div className="absolute -top-4 -left-4 sm:-left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.hero.slotsAvailableBadge}</p>
                  <p className="text-[11px] text-emerald-600 font-medium">{t.hero.instantBookingBadge}</p>
                </div>
              </div>

              {/* Floating Badge 2: Top Rating */}
              <div className="absolute -bottom-5 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 max-w-[210px]">
                <div className="flex items-center space-x-1 text-amber-400 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs font-bold text-slate-900">{t.hero.ratingBadge}</p>
                <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{t.hero.ratingSubtext}</p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
