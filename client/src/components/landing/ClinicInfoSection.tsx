import React from 'react';
import { 
  Clock, 
  MapPin, 
  Phone, 
  Car, 
  ShieldCheck, 
  CheckCircle,
  Calendar,
  PhoneCall
} from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

export const ClinicInfoSection: React.FC = () => {
  const { setActiveView, resetBooking, language } = useClinicStore();
  const t = translations[language];

  const handleBookAppointment = () => {
    resetBooking();
    setActiveView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="hours-contact" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Specialty Care & Booking Highlight Banner */}
        <div className="mb-16 bg-gradient-to-r from-dental-800 via-dental-700 to-cyanAccent-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="inline-flex items-center text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full mb-1">
                {t.clinicInfo.bannerTag}
              </div>
              <h3 className="text-xl sm:text-2xl font-black">
                {t.clinicInfo.bannerTitle}
              </h3>
              <p className="text-xs sm:text-sm text-cyanAccent-100 max-w-xl mt-0.5">
                {t.clinicInfo.bannerSub}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:${t.phone1}`}
              className="px-5 py-3 rounded-xl bg-white text-dental-700 font-bold text-sm shadow-md hover:bg-slate-50 transition flex items-center"
            >
              <PhoneCall className="w-4 h-4 mr-2 ml-2" />
              <span>{t.phone1}</span>
            </a>
            <a
              href={`tel:${t.phone2}`}
              className="px-5 py-3 rounded-xl bg-dental-950/40 border border-white/30 text-white font-bold text-sm hover:bg-dental-950/60 transition flex items-center"
            >
              <Phone className="w-4 h-4 mr-2 ml-2" />
              <span>{t.phone2}</span>
            </a>
            <button
              onClick={handleBookAppointment}
              className="px-5 py-3 rounded-xl bg-white/20 border border-white/40 text-white font-bold text-sm hover:bg-white/30 transition flex items-center"
            >
              <Calendar className="w-4 h-4 mr-2 ml-2" />
              <span>{t.clinicInfo.bookVisit}</span>
            </button>
          </div>
        </div>

        {/* 2-Column Info & Directions Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Hours & Contact Information (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Working Hours Card */}
            <div className="bg-slate-50 rounded-3xl p-7 border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2 gap-2">
                  <Clock className="w-5 h-5 text-dental-600" />
                  <h3 className="text-lg font-bold text-slate-900">{t.clinicInfo.hoursTitle}</h3>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 ml-1.5 animate-pulse" />
                  {t.clinicInfo.openNow}
                </span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between py-2 border-b border-slate-200/80">
                  <span className="text-slate-600 font-semibold">{t.clinicInfo.saturdayToWed}</span>
                  <span className="text-slate-900 font-bold">{t.clinicInfo.timeDaily}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-200/80 bg-dental-50/50 p-2 rounded-xl">
                  <span className="text-dental-800 font-bold">{t.clinicInfo.monAndThu}</span>
                  <span className="text-dental-800 font-bold">{t.clinicInfo.timeSpecial}</span>
                </div>

                <div className="flex justify-between py-2 text-dental-900 bg-cyanAccent-50/60 p-2 rounded-xl">
                  <span className="font-bold">{language === 'ar' ? 'الجمعة (عيادة د. دينا - يومها الأساسي)' : 'Friday (Dr. Dina - Primary Day)'}</span>
                  <span className="font-bold">{language === 'ar' ? '5 مساءً - 9 مساءً' : '5:00 PM - 9:00 PM'}</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4 leading-relaxed">
                {language === 'ar'
                  ? '* د. تامر الليثي: يومياً 4 - 10 م عدا الاثنين والخميس 2 - 7 م • د. دينا (طبيبة مساعدة): الاثنين والأربعاء والخميس 2 - 10 م، والجمعة 5 - 9 م • د. إسلام أشرف (طبيب مساعد): السبت والأحد والثلاثاء 5 - 10 م.'
                  : '* Dr. Tamer: Daily 4-10 PM (Mon/Thu 2-7 PM) • Dr. Dina (Associate): Mon, Wed, Thu 2-10 PM, Fri 5-9 PM • Dr. Eslam (Associate): Sat, Sun, Tue 5-10 PM.'}
              </p>
            </div>

            {/* Direct Contact Details */}
            <div className="bg-slate-50 rounded-3xl p-7 border border-slate-200 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">{t.clinicInfo.phonesTitle}</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-3 gap-3">
                  <MapPin className="w-5 h-5 text-dental-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-bold text-slate-900">{t.clinicName}</p>
                    <p className="text-xs text-slate-700 font-semibold mt-1 leading-relaxed">
                      {t.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 gap-3 pt-2">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="text-xs text-slate-800 font-bold flex items-center gap-3">
                    <a href={`tel:${t.phone1}`} className="hover:text-dental-600 underline">{t.phone1}</a>
                    <span className="text-slate-400">/</span>
                    <a href={`tel:${t.phone2}`} className="hover:text-dental-600 underline">{t.phone2}</a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Address, Landmark & Directions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Map Representation Container */}
            <div className="bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 relative h-80 sm:h-96 shadow-md flex flex-col justify-end p-6">
              
              {/* Stylized Realistic Map Graphic Background */}
              <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] bg-slate-100" />
              
              {/* Simulated Map Elements */}
              <div className="absolute inset-0 flex items-center justify-center opacity-70 pointer-events-none">
                <div className="w-full h-12 bg-slate-300/40 transform -rotate-12 absolute" />
                <div className="w-16 h-full bg-slate-300/40 transform rotate-45 absolute" />
                <div className="w-full h-8 bg-dental-200/50 transform rotate-6 absolute" />
              </div>

              {/* Pin Marker */}
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                <div className="bg-slate-900 text-white text-xs font-bold px-4 py-1.5 rounded-xl shadow-xl mb-1 flex items-center space-x-1 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-cyanAccent-400 animate-ping mr-1 ml-1" />
                  <span>{t.clinicName}</span>
                </div>
                <div className="w-11 h-11 rounded-full bg-dental-600 text-white flex items-center justify-center shadow-2xl border-2 border-white ring-4 ring-dental-400/30">
                  <MapPin className="w-6 h-6" />
                </div>
                <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full mt-1 shadow-xs">
                  {language === 'ar' ? 'أمام نادي سانتوس الرياضي' : 'Opposite Santos Club'}
                </span>
              </div>

              {/* Transit & Parking Details Card inside map */}
              <div className="relative z-10 bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-lg space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.clinicInfo.transitTitle}
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {t.clinicInfo.transitDesc}
                </p>
                <div className="flex items-center text-xs text-dental-700 font-bold pt-1">
                  <Car className="w-4 h-4 mr-1.5 ml-1.5 text-dental-600" />
                  <span>{language === 'ar' ? 'أماكن ركن سيارات متوفرة أمام العيادة والنادي' : 'Parking available in front of the clinic and sports club'}</span>
                </div>
              </div>

            </div>

            {/* Address Banner */}
            <div className="p-4 rounded-2xl bg-dental-50/80 border border-dental-200 flex items-start space-x-3 gap-3">
              <CheckCircle className="w-5 h-5 text-dental-600 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-800 leading-relaxed font-semibold">
                {t.address}
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
