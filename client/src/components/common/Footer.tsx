import React from 'react';
import { Sparkles, Phone, Mail, MapPin, Clock, ShieldCheck, Award } from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

export const Footer: React.FC = () => {
  const { setActiveView, language } = useClinicStore();
  const t = translations[language];

  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Clinic Brand & Trust */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-dental-500 to-cyanAccent-500 flex items-center justify-center text-white shadow-md shadow-dental-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">{t.clinicName}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {t.footer.aboutClinic}
            </p>
            <div className="flex items-center space-x-4 gap-4 pt-2">
              <div className="flex items-center text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 mr-1.5 ml-1.5" />
                <span>{language === 'ar' ? 'تعقيم طبي رقمي 100%' : '100% Sterile Autoclave'}</span>
              </div>
              <div className="flex items-center text-xs text-slate-300">
                <Award className="w-4 h-4 text-cyanAccent-400 mr-1.5 ml-1.5" />
                <span>{language === 'ar' ? 'أطباء معتمدون واستشاريون' : 'Senior Consultants'}</span>
              </div>
            </div>
          </div>

          {/* Treatments / Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              {t.nav.services}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li><button onClick={() => { setActiveView('landing'); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-cyanAccent-400 transition">{language === 'ar' ? 'تبييض الأسنان بالليزر' : 'Laser Teeth Whitening'}</button></li>
              <li><button onClick={() => { setActiveView('landing'); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-cyanAccent-400 transition">{language === 'ar' ? 'زراعة الأسنان الدقيقة' : 'Precision Dental Implants'}</button></li>
              <li><button onClick={() => { setActiveView('landing'); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-cyanAccent-400 transition">{language === 'ar' ? 'عدسات الفينير والابتسامة' : 'Porcelain Veneers'}</button></li>
              <li><button onClick={() => { setActiveView('landing'); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-cyanAccent-400 transition">{language === 'ar' ? 'علاج وحشو العصب روتاري' : 'Painless Root Canal'}</button></li>
              <li><button onClick={() => { setActiveView('landing'); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }); }} className="hover:text-cyanAccent-400 transition">{language === 'ar' ? 'تنظيف الجير والأيرفلو' : 'Ultrasonic Cleaning'}</button></li>
            </ul>
          </div>

          {/* Operational Hours */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              {t.hoursHeader}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li className="flex justify-between gap-2">
                <span>{language === 'ar' ? 'السبت - الأربعاء:' : 'Sat, Sun, Tue, Wed:'}</span>
                <span className="text-white font-bold">4:00 PM – 10:00 PM</span>
              </li>
              <li className="flex justify-between gap-2 text-cyanAccent-300">
                <span>{language === 'ar' ? 'الاثنين والخميس:' : 'Mon & Thu:'}</span>
                <span className="font-bold">2:00 PM – 7:00 PM</span>
              </li>
              <li className="flex justify-between gap-2 text-cyanAccent-300">
                <span>{language === 'ar' ? 'الجمعة:' : 'Friday:'}</span>
                <span className="font-bold">{language === 'ar' ? 'دكتورة دينا فقط (5م - 9م)' : 'Dr. Dina Only (5-9 PM)'}</span>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center space-x-2 gap-2">
              <Clock className="w-4 h-4 text-cyanAccent-400 shrink-0" />
              <span className="text-xs text-slate-300">
                {language === 'ar' ? 'فحص تشخيصي بمواعيد مسبقة منتظمة' : 'Pre-scheduled diagnostic visits'}
              </span>
            </div>
          </div>

          {/* Contact & Location */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              {language === 'ar' ? 'العنوان والتواصل' : 'Visit & Contact'}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-start space-x-3 gap-3">
                <MapPin className="w-5 h-5 text-dental-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-semibold text-slate-300">{t.address}</span>
              </div>
              <div className="flex items-center space-x-3 gap-3">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="flex items-center gap-2 font-bold text-white">
                  <a href={`tel:${t.phone1}`} className="hover:text-cyanAccent-400">{t.phone1}</a>
                  <span>/</span>
                  <a href={`tel:${t.phone2}`} className="hover:text-cyanAccent-400">{t.phone2}</a>
                </div>
              </div>
              <div className="flex items-center space-x-3 gap-3">
                <Mail className="w-4 h-4 text-dental-400 shrink-0" />
                <a href="mailto:info@newsmile-eg.com" className="hover:text-white transition">info@newsmile-eg.com</a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{t.footer.rights}</p>
          <div className="flex items-center space-x-6 gap-6">
            <span>{t.address}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
