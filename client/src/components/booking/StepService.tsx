import React, { useState } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { Service } from '../../types';
import { Check, Clock, Search, Sparkles } from 'lucide-react';
import { translations, formatPrice, isConsultationService } from '../../i18n/translations';

export const StepService: React.FC = () => {
  const { 
    services, 
    selectedService, 
    setSelectedService, 
    setBookingStep, 
    language, 
    currency 
  } = useClinicStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const t = translations[language];

  const categories = language === 'ar'
    ? ['الكل', 'وقائي وفحص', 'تجميلي', 'تركيبات وزراعة', 'علاج الجذور', 'تقويم الأسنان', 'طوارئ وجراحة']
    : ['All', 'Preventative', 'Cosmetic', 'Restorative', 'Orthodontics', 'Surgical'];

  const filtered = services.filter((s) => {
    if (!s.isActive) return false;
    const sName = language === 'ar' && s.nameAr ? s.nameAr : s.name;
    const sDesc = language === 'ar' && s.descriptionAr ? s.descriptionAr : s.description;
    const matchesCategory = categoryFilter === 'All' || categoryFilter === 'الكل' || 
      (language === 'ar' ? s.categoryAr === categoryFilter : s.category.toLowerCase() === categoryFilter.toLowerCase());
    const matchesSearch = sName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          sDesc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
  };

  const handleContinue = () => {
    if (selectedService) {
      setBookingStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">{t.booking.step1Title}</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          {t.booking.step1Sub}
        </p>
      </div>

      {/* Search and Category Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-3xl mx-auto">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={language === 'ar' ? 'ابحث عن كشف أو علاج...' : 'Search treatments...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 rtl:pl-4 rtl:pr-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-dental-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {categories.map((cat) => {
            const isSelected = categoryFilter === cat || (cat === 'All' && categoryFilter === 'الكل') || (cat === 'الكل' && categoryFilter === 'All');
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  isSelected
                    ? 'bg-dental-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Service Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
        {filtered.map((service) => {
          const isSelected = selectedService?.id === service.id;
          const name = language === 'ar' && service.nameAr ? service.nameAr : service.name;
          const category = language === 'ar' && service.categoryAr ? service.categoryAr : service.category;
          const desc = language === 'ar' && service.descriptionAr ? service.descriptionAr : service.description;

          return (
            <div
              key={service.id}
              onClick={() => handleSelectService(service)}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-dental-50/80 border-dental-600 shadow-md ring-2 ring-dental-400/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                    {category}
                  </span>
                  {isConsultationService(service) ? (
                    <span className="text-sm sm:text-base font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 shadow-xs">
                      <span className="text-[10px] font-bold opacity-80 mr-1 ml-1">{language === 'ar' ? 'سعر الكشف:' : 'Exam:'}</span>
                      {formatPrice(service.price, currency, language)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-cyanAccent-950 bg-cyanAccent-50 px-2.5 py-1 rounded-lg border border-cyanAccent-200 shadow-xs">
                      <Sparkles className="w-3 h-3 text-cyanAccent-600 shrink-0" />
                      <span>{t.servicesSection.priceOnExam}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900">{name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {desc}
                </p>
              </div>

              <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center text-slate-500">
                  <Clock className="w-3.5 h-3.5 mr-1 ml-1 text-dental-500" />
                  <span>~{service.durationMinutes} {language === 'ar' ? 'دقيقة' : 'mins'}</span>
                </div>

                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  isSelected ? 'bg-dental-600 text-white' : 'border border-slate-300'
                }`}>
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      <div className="max-w-4xl mx-auto pt-4 flex items-center justify-between border-t border-slate-200">
        <div className="text-xs text-slate-500">
          {selectedService ? (
            <span>
              {language === 'ar' ? 'العلاج المختار: ' : 'Selected: '}
              <strong className="text-slate-800">
                {language === 'ar' && selectedService.nameAr ? selectedService.nameAr : selectedService.name}
              </strong>
              {isConsultationService(selectedService) ? (
                <span className="text-emerald-700 font-bold mr-1 ml-1"> ({formatPrice(selectedService.price, currency, language)})</span>
              ) : (
                <span className="text-cyanAccent-800 font-bold mr-1 ml-1"> - {t.servicesSection.priceOnExam}</span>
              )}
            </span>
          ) : (
            <span>{language === 'ar' ? 'يرجى اختيار العلاج المطلوب للمتابعة' : 'Please select a procedure to continue'}</span>
          )}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selectedService}
          className="px-6 py-3 rounded-xl bg-dental-600 text-white font-bold text-xs sm:text-sm hover:bg-dental-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
        >
          {t.booking.nextChooseDoctor}
        </button>
      </div>
    </div>
  );
};
