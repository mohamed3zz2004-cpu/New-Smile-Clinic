import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar, 
  User, 
  ShieldCheck, 
  PhoneCall, 
  Menu, 
  X, 
  Clock, 
  MapPin, 
  ChevronRight,
  Globe,
  Coins
} from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations, Currency } from '../../i18n/translations';

export const Navbar: React.FC = () => {
  const { 
    activeView, 
    setActiveView, 
    resetBooking, 
    language, 
    setLanguage, 
    currency, 
    setCurrency 
  } = useClinicStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[language];

  const handleNavClick = (view: 'landing' | 'booking' | 'portal' | 'admin', anchorId?: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);

    if (view === 'landing' && anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBookClick = () => {
    resetBooking();
    setActiveView('booking');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    const nextLang = language === 'ar' ? 'en' : 'ar';
    setLanguage(nextLang);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs transition-all">
      {/* Top Micro-Bar: Emergency, Working Hours & Address */}
      <div className="bg-gradient-to-r from-slate-900 via-dental-950 to-slate-900 text-white text-xs py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="flex items-center text-cyanAccent-400 font-semibold">
              <span className="relative flex h-2 w-2 mr-2 ml-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyanAccent-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyanAccent-500"></span>
              </span>
              <span>{t.bookingHotline}</span>
            </div>

            <div className="hidden md:flex items-center text-slate-300">
              <Clock className="w-3.5 h-3.5 mx-1 text-slate-400" />
              <button type="button" className="hover:underline" onClick={() => handleNavClick('landing', 'hours-contact')}>
                {language === 'ar' ? 'عرض ساعات العمل بتوقيت القاهرة' : 'View clinic hours in Cairo time'}
              </button>
            </div>

            <div className="hidden lg:flex items-center text-slate-300 truncate max-w-md">
              <MapPin className="w-3.5 h-3.5 mx-1 text-slate-400 shrink-0" />
              <span className="truncate">{t.address}</span>
            </div>
          </div>

          {/* Right Side: Phone & Selectors */}
          <div className="flex items-center space-x-3 gap-2">
            
            {/* Phone Hotlines */}
            <div className="flex items-center space-x-2 text-cyanAccent-300 font-bold">
              <PhoneCall className="w-3.5 h-3.5" />
              <a href={`tel:${t.phone1}`} className="hover:underline tracking-wide">{t.phone1}</a>
              <span className="text-slate-500">/</span>
              <a href={`tel:${t.phone2}`} className="hover:underline tracking-wide">{t.phone2}</a>
            </div>

            {/* Currency Selector */}
            <div className="flex items-center space-x-1 bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700 text-[11px]">
              <Coins className="w-3 h-3 text-amber-400 mr-1 ml-1" />
              <button 
                onClick={() => setCurrency('EGP')} 
                className={`px-1.5 py-0.5 rounded font-bold transition ${currency === 'EGP' ? 'bg-dental-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                ج.م EGP
              </button>
              <button 
                onClick={() => setCurrency('USD')} 
                className={`px-1.5 py-0.5 rounded font-bold transition ${currency === 'USD' ? 'bg-dental-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                $ USD
              </button>
              <button 
                onClick={() => setCurrency('SAR')} 
                className={`px-1.5 py-0.5 rounded font-bold transition ${currency === 'SAR' ? 'bg-dental-600 text-white' : 'text-slate-300 hover:text-white'}`}
              >
                ر.س SAR
              </button>
            </div>

            {/* Language Switcher Button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 px-2.5 py-0.5 rounded-lg bg-cyanAccent-500/20 text-cyanAccent-300 hover:bg-cyanAccent-500/30 border border-cyanAccent-400/30 text-xs font-bold transition"
              title="Switch Language / تغيير اللغة"
            >
              <Globe className="w-3.5 h-3.5 mr-1 ml-1" />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>

          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Clinic Brand */}
          <div 
            onClick={() => handleNavClick('landing')} 
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-dental-600 via-dental-500 to-cyanAccent-500 flex items-center justify-center text-white shadow-md shadow-dental-500/20 group-hover:scale-105 transition-transform duration-200 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                  {t.clinicName}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-dental-50 text-dental-700 border border-dental-200">
                  {language === 'ar' ? 'عيادة متخصصة' : 'Specialized Studio'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                {t.clinicSubtitle}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 font-semibold text-xs sm:text-sm text-slate-600">
            <button
              onClick={() => handleNavClick('landing', 'services')}
              className="px-3 py-2 rounded-lg hover:text-dental-700 hover:bg-slate-100 transition"
            >
              {t.nav.services}
            </button>
            <button
              onClick={() => handleNavClick('landing', 'doctors')}
              className="px-3 py-2 rounded-lg hover:text-dental-700 hover:bg-slate-100 transition"
            >
              {t.nav.doctors}
            </button>
            <button
              onClick={() => handleNavClick('landing', 'transformations')}
              className="px-3 py-2 rounded-lg hover:text-dental-700 hover:bg-slate-100 transition"
            >
              {t.nav.transformations}
            </button>
            <button
              onClick={() => handleNavClick('landing', 'testimonials')}
              className="px-3 py-2 rounded-lg hover:text-dental-700 hover:bg-slate-100 transition"
            >
              {t.nav.testimonials}
            </button>
            <button
              onClick={() => handleNavClick('landing', 'hours-contact')}
              className="px-3 py-2 rounded-lg hover:text-dental-700 hover:bg-slate-100 transition"
            >
              {t.nav.clinicInfo}
            </button>
          </nav>

          {/* Action Portals & Book Button */}
          <div className="hidden sm:flex items-center space-x-2.5">
            {/* Patient Portal Switcher */}
            <button
              onClick={() => handleNavClick('portal')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                activeView === 'portal'
                  ? 'bg-dental-50 text-dental-700 border-dental-300 ring-2 ring-dental-400/20'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <User className="w-3.5 h-3.5 text-dental-600" />
              <span>{t.nav.patientPortal}</span>
            </button>

            {/* Clinic Admin Switcher */}
            <button
              onClick={() => handleNavClick('admin')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                activeView === 'admin'
                  ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-800/30'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-cyanAccent-400" />
              <span>{t.nav.adminCrm}</span>
            </button>

            {/* Book Appointment CTA */}
            <button
              onClick={handleBookClick}
              className="relative inline-flex items-center justify-center px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-dental-600 via-dental-500 to-cyanAccent-600 rounded-xl shadow-md shadow-dental-500/25 hover:from-dental-700 hover:to-cyanAccent-700 active:scale-[0.98] transition-all"
            >
              <Calendar className="w-4 h-4 mr-1.5 ml-1.5" />
              <span>{t.nav.bookAppointment}</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center space-x-2">
            <button
              onClick={handleBookClick}
              className="px-3 py-1.5 text-xs font-bold text-white bg-dental-600 rounded-lg"
            >
              {t.nav.bookShort}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 animate-fadeIn">
          {/* Mobile currency and lang */}
          <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={toggleLanguage}
              className="font-bold text-dental-700 flex items-center"
            >
              <Globe className="w-3.5 h-3.5 mr-1 ml-1" />
              <span>{language === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            <div className="flex items-center gap-1 font-bold">
              <button onClick={() => setCurrency('EGP')} className={`px-2 py-1 rounded ${currency === 'EGP' ? 'bg-dental-600 text-white' : 'text-slate-600'}`}>ج.م</button>
              <button onClick={() => setCurrency('USD')} className={`px-2 py-1 rounded ${currency === 'USD' ? 'bg-dental-600 text-white' : 'text-slate-600'}`}>$</button>
              <button onClick={() => setCurrency('SAR')} className={`px-2 py-1 rounded ${currency === 'SAR' ? 'bg-dental-600 text-white' : 'text-slate-600'}`}>ر.س</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pb-2">
            <button
              onClick={() => handleNavClick('portal')}
              className="flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
            >
              <User className="w-4 h-4 mr-1.5 ml-1.5 text-dental-600" />
              {t.nav.patientPortal}
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className="flex items-center justify-center p-2.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-bold text-white"
            >
              <ShieldCheck className="w-4 h-4 mr-1.5 ml-1.5 text-cyanAccent-400" />
              {t.nav.adminCrm}
            </button>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => handleNavClick('landing', 'services')}
              className="w-full text-left rtl:text-right px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center justify-between"
            >
              <span>{t.nav.services}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
            </button>
            <button
              onClick={() => handleNavClick('landing', 'doctors')}
              className="w-full text-left rtl:text-right px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center justify-between"
            >
              <span>{t.nav.doctors}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
            </button>
            <button
              onClick={() => handleNavClick('landing', 'transformations')}
              className="w-full text-left rtl:text-right px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center justify-between"
            >
              <span>{t.nav.transformations}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
            </button>
            <button
              onClick={() => handleNavClick('landing', 'hours-contact')}
              className="w-full text-left rtl:text-right px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center justify-between"
            >
              <span>{t.nav.clinicInfo}</span>
              <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
            </button>
          </div>

          <button
            onClick={handleBookClick}
            className="w-full py-3 text-center text-sm font-bold text-white bg-gradient-to-r from-dental-600 to-cyanAccent-600 rounded-xl shadow-md"
          >
            {t.nav.bookAppointment}
          </button>
        </div>
      )}
    </header>
  );
};
