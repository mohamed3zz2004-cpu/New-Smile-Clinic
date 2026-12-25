import React, { useState } from 'react';
import { 
  Check, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  X 
} from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { Service } from '../../types';
import { translations, formatPrice, isConsultationService } from '../../i18n/translations';

export const ServicesCatalog: React.FC = () => {
  const { services: catalog, startBookingForService, language, currency } = useClinicStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalService, setActiveModalService] = useState<Service | null>(null);

  const services = catalog.filter(s => s.isActive);
  const t = translations[language];

  const categories = language === 'ar'
    ? ['الكل', 'وقائي وفحص', 'تجميلي', 'تركيبات وزراعة', 'علاج الجذور', 'تقويم الأسنان', 'طوارئ وجراحة']
    : ['All', 'Preventative', 'Cosmetic', 'Restorative', 'Orthodontics', 'Surgical'];

  const filteredServices = selectedCategory === 'All' || selectedCategory === 'الكل'
    ? services
    : services.filter(s => {
        if (language === 'ar') {
          return s.categoryAr === selectedCategory || s.category.toLowerCase() === selectedCategory.toLowerCase();
        }
        return s.category.toLowerCase() === selectedCategory.toLowerCase();
      });

  return (
    <section id="services" className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-dental-100 text-dental-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-dental-600 mr-1.5 ml-1.5" />
            <span>{t.servicesSection.eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {t.servicesSection.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {t.servicesSection.subtitle}
          </p>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat || (cat === 'All' && selectedCategory === 'الكل') || (cat === 'الكل' && selectedCategory === 'All');
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    isSelected
                      ? 'bg-dental-600 text-white shadow-md shadow-dental-600/20'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredServices.map((service) => {
            const title = language === 'ar' && service.nameAr ? service.nameAr : service.name;
            const categoryName = language === 'ar' && service.categoryAr ? service.categoryAr : service.category;
            const desc = language === 'ar' && service.descriptionAr ? service.descriptionAr : service.description;
            const benefitsList = language === 'ar' && service.benefitsAr ? service.benefitsAr : service.benefits;

            return (
              <div
                key={service.id}
                className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-dental-300 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Service Thumbnail */}
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={service.imageUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-dental-800 border border-dental-100 shadow-sm">
                      {categoryName}
                    </div>
                  </div>

                  {/* Service Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-dental-600 transition-colors leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mt-1">
                        {desc}
                      </p>
                    </div>

                    {/* Price / Exam Notice Badge */}
                    <div className="pt-0.5">
                      {isConsultationService(service) ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
                          <span className="text-[11px] font-semibold text-emerald-700">{language === 'ar' ? 'سعر الكشف:' : 'Exam Fee:'}</span>
                          <span className="text-sm font-black text-emerald-700">{formatPrice(service.price, currency, language)}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyanAccent-50 border border-cyanAccent-200 text-cyanAccent-950 text-xs font-bold shadow-xs">
                          <Sparkles className="w-3.5 h-3.5 text-cyanAccent-600 shrink-0" />
                          <span>{t.servicesSection.priceOnExam}</span>
                        </div>
                      )}
                    </div>

                    {/* Duration & Recovery */}
                    <div className="flex items-center space-x-3 gap-2 text-xs text-slate-500 py-2 border-y border-slate-100">
                      <div className="flex items-center">
                        <Clock className="w-3.5 h-3.5 text-dental-500 mr-1 ml-1" />
                        <span>{service.durationMinutes} {t.servicesSection.minutes}</span>
                      </div>
                    </div>

                    {/* Key Benefits */}
                    <ul className="space-y-1 text-xs text-slate-700">
                      {benefitsList.slice(0, 2).map((benefit, idx) => (
                        <li key={idx} className="flex items-start">
                          <Check className="w-3.5 h-3.5 text-emerald-500 mr-1.5 ml-1.5 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-5 pt-0 flex items-center gap-2">
                  <button
                    onClick={() => startBookingForService(service)}
                    className="flex-1 inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-dental-50 text-dental-700 hover:bg-dental-600 hover:text-white font-bold text-xs transition-all shadow-xs group/btn"
                  >
                    <span>{t.servicesSection.bookProcedure}</span>
                    <ArrowRight className="w-3.5 h-3.5 mr-1 ml-1 rtl:rotate-180 group-hover/btn:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => setActiveModalService(service)}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                    title={t.servicesSection.details}
                  >
                    {t.servicesSection.details}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Modal: Full Procedure Breakdown */}
      {activeModalService && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setActiveModalService(null)}
              className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-dental-100 text-dental-800 text-xs font-bold">
                  {language === 'ar' && activeModalService.categoryAr ? activeModalService.categoryAr : activeModalService.category}
                </span>
                {isConsultationService(activeModalService) ? (
                  <div className="flex items-center space-x-2 rtl:space-x-reverse bg-emerald-50 px-3.5 py-1.5 rounded-2xl border border-emerald-200">
                    <span className="text-xs font-bold text-emerald-800">{t.servicesSection.consultationFeeLabel}:</span>
                    <span className="text-xl font-black text-emerald-700">
                      {formatPrice(activeModalService.price, currency, language)}
                    </span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-cyanAccent-50 border border-cyanAccent-200 text-xs font-bold text-cyanAccent-950 shadow-xs">
                    <Sparkles className="w-4 h-4 text-cyanAccent-600 shrink-0" />
                    <span>{t.servicesSection.priceOnExam}</span>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  {language === 'ar' && activeModalService.nameAr ? activeModalService.nameAr : activeModalService.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {language === 'ar' && activeModalService.fullDescriptionAr ? activeModalService.fullDescriptionAr : activeModalService.fullDescription}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{language === 'ar' ? 'مدة الجلسة التقديرية' : 'Estimated Session'}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{activeModalService.durationMinutes} {t.servicesSection.minutes}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">{t.servicesSection.recoveryDays}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {activeModalService.recoveryDays === 0 ? t.servicesSection.noDowntime : `${activeModalService.recoveryDays} ${language === 'ar' ? 'أيام' : 'days'}`}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {t.servicesSection.advantages}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {((language === 'ar' && activeModalService.benefitsAr ? activeModalService.benefitsAr : activeModalService.benefits) || []).map((benefit: string, i: number) => (
                    <div key={i} className="flex items-start text-xs text-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 mr-2 ml-2 shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center gap-3">
                <button
                  onClick={() => {
                    const s = activeModalService;
                    setActiveModalService(null);
                    startBookingForService(s);
                  }}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-dental-600 to-cyanAccent-600 text-white font-bold text-sm shadow-md shadow-dental-500/30 hover:from-dental-700 hover:to-cyanAccent-700 transition"
                >
                  {t.servicesSection.proceedBooking}
                </button>
                <button
                  onClick={() => setActiveModalService(null)}
                  className="py-3.5 px-5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200 transition"
                >
                  {t.servicesSection.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
