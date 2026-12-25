import React, { useState } from 'react';
import { 
  Star, 
  Calendar, 
  Award, 
  Clock, 
  Phone, 
  CheckCircle2, 
  Camera, 
  Edit3, 
  X, 
  Check,
  UserRound 
} from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';
import { Dentist } from '../../types';

export const DentistDirectory: React.FC = () => {
  const { isAdminAuthenticated, dentists, startBookingForDentist, language, updateDentistPhoto } = useClinicStore();
  const t = translations[language];

  const [editingDoctorPhoto, setEditingDoctorPhoto] = useState<Dentist | null>(null);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  const handleSavePhoto = () => {
    if (editingDoctorPhoto && newPhotoUrl.trim()) {
      updateDentistPhoto(editingDoctorPhoto.id, newPhotoUrl.trim());
      setEditingDoctorPhoto(null);
      setNewPhotoUrl('');
    }
  };

  return (
    <section id="doctors" className="py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-cyanAccent-50 text-cyanAccent-700 text-xs font-bold">
            <Award className="w-3.5 h-3.5 text-cyanAccent-600 mr-1.5 ml-1.5" />
            <span>{t.doctorsSection.eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {t.doctorsSection.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {t.doctorsSection.subtitle}
          </p>
        </div>

        {/* Dentists Directory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {dentists.map((dentist) => {
            const name = language === 'ar' && dentist.nameAr ? dentist.nameAr : dentist.name;
            const title = language === 'ar' && dentist.titleAr ? dentist.titleAr : dentist.title;
            const specialty = language === 'ar' && dentist.specialtyAr ? dentist.specialtyAr : dentist.specialty;
            const qual = language === 'ar' && dentist.qualificationAr ? dentist.qualificationAr : dentist.qualification;
            const bio = language === 'ar' && dentist.bioAr ? dentist.bioAr : dentist.bio;

            const workingDaysText = dentist.id === 'doc-1'
              ? (language === 'ar' 
                  ? 'يومياً (السبت - الخميس) • الجمعة إجازة' 
                  : 'Daily (Sat - Thu) • Fri Off')
              : dentist.id === 'doc-3'
              ? (language === 'ar'
                  ? 'الاثنين، الأربعاء، الخميس، الجمعة (يومها الأساسي)'
                  : 'Mon, Wed, Thu, Fri (Primary Day)')
              : (language === 'ar'
                  ? '3 أيام فقط: السبت، الأحد، الثلاثاء'
                  : '3 Days: Saturday, Sunday, Tuesday');

            const shiftHoursText = dentist.id === 'doc-1'
              ? (language === 'ar' 
                  ? 'يومياً 4م - 10م (الاثنين والخميس 2م - 7م)' 
                  : 'Daily 4-10 PM (Mon & Thu 2-7 PM)')
              : dentist.id === 'doc-3'
              ? (language === 'ar'
                  ? 'الجمعة من 5م إلى 9م (باقي الأيام 2م - 10م)'
                  : 'Fri 5-9 PM (Other days 2-10 PM)')
              : (language === 'ar'
                  ? 'من 5 مساءً إلى 10 مساءً'
                  : '5:00 PM – 10:00 PM');

            const isAssistant = dentist.id === 'doc-2' || dentist.id === 'doc-3';

            return (
              <div
                key={dentist.id}
                className="bg-slate-50/90 rounded-3xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between hover:shadow-xl hover:border-dental-300 transition-all duration-300 group relative"
              >
                {/* Photo change badge trigger (only for doctors with image) */}
                {isAdminAuthenticated && !isAssistant && dentist.avatarUrl && (
                  <button
                    onClick={() => {
                      setEditingDoctorPhoto(dentist);
                      setNewPhotoUrl(dentist.avatarUrl);
                    }}
                    className="absolute top-4 right-4 rtl:right-auto rtl:left-4 p-2 rounded-xl bg-white/80 hover:bg-white text-slate-500 hover:text-dental-600 shadow-xs border border-slate-200 transition text-xs flex items-center gap-1 opacity-80 hover:opacity-100"
                    title={language === 'ar' ? 'تعديل صورة الطبيب' : 'Change Doctor Photo'}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">{language === 'ar' ? 'تعديل الصورة' : 'Edit Photo'}</span>
                  </button>
                )}

                <div className="space-y-5">
                  {/* Doctor Avatar & Basic info */}
                  <div className="flex items-start space-x-4 gap-4">
                    <div className="relative shrink-0">
                      {dentist.avatarUrl && !isAssistant ? (
                        <img
                          src={dentist.avatarUrl}
                          alt={name}
                          className="w-24 h-24 rounded-2xl object-cover object-top shadow-md border-2 border-white group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-dental-50 via-sky-50 to-dental-100 border-2 border-white shadow-md flex flex-col items-center justify-center text-dental-700 p-2 text-center group-hover:scale-105 transition-transform">
                          <UserRound className="w-9 h-9 text-dental-600 mb-1" />
                          <span className="text-[10px] font-black text-dental-800 leading-tight">
                            {dentist.id === 'doc-3' ? (language === 'ar' ? 'طبيبة مساعدة' : 'Associate') : (language === 'ar' ? 'طبيب مساعد' : 'Associate')}
                          </span>
                        </div>
                      )}
                      <span className="absolute -bottom-1 -right-1 rtl:-right-auto rtl:-left-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-white" title="Active on duty" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1 gap-1 text-amber-500 mb-0.5">
                        <Star className="w-4 h-4 fill-amber-400" />
                        <span className="text-xs font-bold text-slate-800">{dentist.rating}</span>
                        <span className="text-[11px] text-slate-400">({dentist.reviewsCount})</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate group-hover:text-dental-600 transition-colors">
                        {name}
                      </h3>
                      <p className="text-xs text-dental-600 font-bold truncate">
                        {title}
                      </p>
                      <p className="text-[11px] text-slate-500 font-semibold truncate mt-0.5">
                        {qual}
                      </p>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {bio}
                  </p>

                  {/* Schedule Specs */}
                  <div className="space-y-2 pt-3 border-t border-slate-200/80 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">{t.doctorsSection.experience}:</span>
                      <span className="font-bold text-slate-900">
                        {dentist.experienceYears} {language === 'ar' ? 'سنة خبرة سريرية' : 'Years Experience'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">{t.doctorsSection.workingDays}:</span>
                      <span className="font-bold text-slate-800 text-[11px] text-right rtl:text-left">
                        {workingDaysText}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">{t.doctorsSection.shiftHours}:</span>
                      <span className="font-bold text-dental-700 text-[11px]">
                        {shiftHoursText}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500">
                      <span>{language === 'ar' ? 'الهاتف المباشر:' : 'Direct Phone:'}</span>
                      <a href={`tel:${dentist.phone}`} className="font-bold text-slate-900 hover:text-dental-600 underline">
                        {dentist.phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Booking Button */}
                <div className="pt-6">
                  <button
                    onClick={() => startBookingForDentist(dentist)}
                    className="w-full inline-flex items-center justify-center py-3.5 px-4 rounded-2xl bg-dental-600 hover:bg-dental-700 text-white font-bold text-xs shadow-md shadow-dental-600/20 transition-all duration-200"
                  >
                    <Calendar className="w-4 h-4 mr-2 ml-2" />
                    <span>{t.doctorsSection.bookWith} {name}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Friday Off Notice */}
        <div className="mt-8 text-center text-xs font-semibold text-slate-500">
          <Clock className="w-4 h-4 text-amber-500 inline-block mr-1 ml-1" />
          <span>{t.doctorsSection.fridayNote}</span>
        </div>

      </div>

      {/* Modal: Change Doctor Photo (Requirement 3) */}
      {isAdminAuthenticated && editingDoctorPhoto && (
        <div 
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 space-y-4">
            <button
              onClick={() => setEditingDoctorPhoto(null)}
              className="absolute top-5 right-5 rtl:right-auto rtl:left-5 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 gap-2">
              <Camera className="w-5 h-5 text-dental-600" />
              <h3 className="text-lg font-bold text-slate-900">
                {language === 'ar' ? 'تعديل أو تغيير صورة الطبيب' : 'Update Doctor Photo'}
              </h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {language === 'ar' 
                ? `قم بإدخال رابط الصورة الجديدة أو مسارها لصالح ${editingDoctorPhoto.nameAr || editingDoctorPhoto.name}:`
                : `Enter new image URL or local path for ${editingDoctorPhoto.name}:`}
            </p>

            {/* Current preview */}
            <div className="flex items-center space-x-3 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <img
                src={newPhotoUrl || editingDoctorPhoto.avatarUrl}
                alt="Preview"
                className="w-16 h-16 rounded-xl object-cover border border-slate-300"
                onError={(e) => {
                  // Fallback if URL is invalid
                  (e.target as HTMLImageElement).src = editingDoctorPhoto.avatarUrl;
                }}
              />
              <div className="text-xs text-slate-600">
                <p className="font-bold text-slate-900">{editingDoctorPhoto.name}</p>
                <p className="text-[11px] text-slate-400 truncate max-w-[200px]">{newPhotoUrl}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'ar' ? 'رابط الصورة (Image URL / Path)' : 'Image URL or Path'}
              </label>
              <input
                type="text"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                placeholder="/images/dr-tamer.jpg or https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-dental-500"
              />
            </div>

            <div className="pt-3 flex items-center gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDoctorPhoto(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSavePhoto}
                className="flex-1 py-2.5 rounded-xl bg-dental-600 text-white text-xs font-bold hover:bg-dental-700 transition"
              >
                {language === 'ar' ? 'حفظ الصورة' : 'Save Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
