import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle2, MapPin } from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

interface Testimonial {
  id: string;
  nameAr: string;
  nameEn: string;
  locationAr: string;
  locationEn: string;
  treatmentAr: string;
  treatmentEn: string;
  doctorAr: string;
  doctorEn: string;
  rating: number;
  reviewAr: string;
  reviewEn: string;
  dateAr: string;
  dateEn: string;
  avatar: string;
}

const testimonials: Testimonial[] = [
  {
    id: 't-1',
    nameAr: 'مراجع 1',
    nameEn: 'Reviewer 1',
    locationAr: 'مدينة السلام، القاهرة',
    locationEn: 'Al-Salam City, Cairo',
    treatmentAr: 'زراعة أسنان وغرسة تيتانيوم ألماني',
    treatmentEn: 'German Titanium Dental Implant',
    doctorAr: 'د. تامر الليثي',
    doctorEn: 'Dr. Tamer El Leithy',
    rating: 5,
    reviewAr: 'بصراحة كنت مرعوب من فكرة زراعة الأسنان، لكن دكتور تامر الليثي في العيادة غير فكرتي تماماً. دقة متناهية، وبدون أي ألم يذكر بعد العملية، والتعقيم في العيادة فوق الممتاز وموقع العيادة أمام نادي سانتوس سهل جداً في الركنة. تسلم إيدك يا دكتور!',
    reviewEn: 'I was terrified of dental implants, but Dr. Tamer El Leithy completely changed my mind. Pain-free procedure, surgical precision, and hospital-grade sterilization. Truly world-class care in Cairo.',
    dateAr: 'أغسطس 2026',
    dateEn: 'August 2026',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 't-2',
    nameAr: 'مراجع 2',
    nameEn: 'Reviewer 2',
    locationAr: 'مصر الجديدة، القاهرة',
    locationEn: 'Heliopolis, Cairo',
    treatmentAr: 'تبييض الأسنان بالليزر وفينير إيماكس',
    treatmentEn: 'Laser Teeth Whitening & E.max Veneers',
    doctorAr: 'د. إسلام أشرف',
    doctorEn: 'Dr. Eslam Ashraf',
    rating: 5,
    reviewAr: 'عملت تبييض ليزر مع دكتور إسلام أشرف قبل فرحي بأسبوع، والنتيجة كانت مبهرة وابتسامتي طلعت طبيعية جداً وناصعة بدون أي حساسية. المعاملة قمة في الذوق والالتزام بالمواعيد بالدقيقة بدون أي انتظار.',
    reviewEn: 'Dr. Eslam Ashraf did my laser whitening a week before my wedding, and the result was stunning. Natural radiance with zero tooth sensitivity. Impeccable schedule adherence.',
    dateAr: 'يوليو 2026',
    dateEn: 'July 2026',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 't-3',
    nameAr: 'مراجع 3',
    nameEn: 'Reviewer 3',
    locationAr: 'التجمع الخامس، القاهرة',
    locationEn: 'New Cairo (Fifth Settlement)',
    treatmentAr: 'علاج وحشو عصب دقيق بالروتاري في جلسة واحدة',
    treatmentEn: 'Single-Visit Rotary Root Canal Therapy',
    doctorAr: 'د. تامر الليثي',
    doctorEn: 'Dr. Tamer El Leithy',
    rating: 5,
    reviewAr: 'جيت العيادة وأنا عندي ألم نبض فظيع مش قادر أنام منه، دكتور تامر شخص الحالة في دقايق بأشعة ديجيتال وعمل حشو عصب بالروتاري في جلسة واحدة، قمت من على الكرسي كأنه سحر مفيش وجع نهائي. دكتور عبقري وخبرته 20 سنة باينة في كل خطوة.',
    reviewEn: 'Came in with unbearable throbbing nerve pain. Dr. Tamer diagnosed it instantly on 3D digital imaging and finished the root canal in a single visit without pain. Phenomenal 20-year mastery.',
    dateAr: 'يونيو 2026',
    dateEn: 'June 2026',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 't-4',
    nameAr: 'مراجع 4',
    nameEn: 'Reviewer 4',
    locationAr: 'مدينة نصر، القاهرة',
    locationEn: 'Nasr City, Cairo',
    treatmentAr: 'تقويم أسنان شفاف ومتابعة دورية',
    treatmentEn: 'Clear Orthodontic Aligners',
    doctorAr: 'د. إسلام أشرف',
    doctorEn: 'Dr. Eslam Ashraf',
    rating: 5,
    reviewAr: 'كطبيبة بشرية أهتم جداً بمعايير مكافحة العدوى والتعقيم، وما رأيته في العيادة يضاهي أرقى المراكز الأوروبية. دكتور إسلام متابع خطة التقويم الشفاف بدقة والمحاكاة ثلاثية الأبعاد خلتني مطمئنة لكل مرحلة.',
    reviewEn: 'As a physician, infection control is my top priority. The clinic’s sterile protocols match premier European centers. Dr. Eslam\'s orthodontic digital planning gave me immense confidence.',
    dateAr: 'مايو 2026',
    dateEn: 'May 2026',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 't-5',
    nameAr: 'مراجع 5',
    nameEn: 'Reviewer 5',
    locationAr: 'الشروق، القاهرة',
    locationEn: 'El-Shorouk City, Cairo',
    treatmentAr: 'تنظيف جير بالموجات وتلميع أيرفلو وحشو تجميلي',
    treatmentEn: 'Ultrasonic Scaling, Airflow Polishing & Composite Restoration',
    doctorAr: 'د. تامر الليثي',
    doctorEn: 'Dr. Tamer El Leithy',
    rating: 5,
    reviewAr: 'التنظيف بالأيرفلو شال كل تصبغات القهوة والسجائر ورجع أسناني ناعمة ونظيفة جداً، وبدون أي ألم أو نزيف في اللثة. كمان نظام الحجز أونلاين على الموقع فوري ومريح جداً وريحني من الانتظار.',
    reviewEn: 'Ultrasonic and airflow cleaning removed all stubborn coffee stains without bleeding gums. The online booking system made scheduling frictionless.',
    dateAr: 'أبريل 2026',
    dateEn: 'April 2026',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  },
];

export const TestimonialsSlider: React.FC = () => {
  const { language } = useClinicStore();
  const t = translations[language];
  const [currentIndex, setCurrentIndex] = useState(0);

  const prev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const next = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const item = testimonials[currentIndex];
  const reviewerName = language === 'ar' ? item.nameAr : item.nameEn;
  const reviewerLocation = language === 'ar' ? item.locationAr : item.locationEn;
  const treatmentName = language === 'ar' ? item.treatmentAr : item.treatmentEn;
  const doctorName = language === 'ar' ? item.doctorAr : item.doctorEn;
  const reviewText = language === 'ar' ? item.reviewAr : item.reviewEn;
  const dateText = language === 'ar' ? item.dateAr : item.dateEn;

  return (
    <section id="testimonials" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1 rounded-full bg-dental-100 text-dental-800 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 mr-1.5 ml-1.5" />
            <span>{t.testimonials.eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {t.testimonials.title}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            {t.testimonials.subtitle}
          </p>
        </div>

        {/* Carousel Card */}
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-200 relative">
          <div className="absolute top-6 right-8 rtl:right-auto rtl:left-8 text-slate-100 pointer-events-none">
            <Quote className="w-24 h-24 stroke-1 opacity-30" />
          </div>

          <div className="space-y-6 relative z-10">
            {/* Stars */}
            <div className="flex items-center space-x-1 rtl:space-x-reverse text-amber-400">
              {[...Array(item.rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>

            {/* Review text */}
            <p className="text-base sm:text-xl text-slate-700 font-medium leading-relaxed italic">
              "{reviewText}"
            </p>

            {/* Reviewer Details */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-100">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <img
                  src={item.avatar}
                  alt={reviewerName}
                  className="w-14 h-14 rounded-full object-cover border-2 border-dental-200 shadow-xs shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">{reviewerName}</h4>
                    <span className="inline-flex items-center text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                      {t.testimonials.verified}
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-slate-500 font-medium mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400 mr-1 rtl:mr-0 rtl:ml-1" />
                    <span>{reviewerLocation}</span>
                  </div>
                  <p className="text-xs text-dental-700 font-semibold mt-0.5">
                    {treatmentName} • {language === 'ar' ? `بإشراف ${doctorName}` : `Under ${doctorName}`}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{dateText}</p>
                </div>
              </div>

              {/* Slider Controls */}
              <div className="flex items-center space-x-2 rtl:space-x-reverse shrink-0 self-end sm:self-center">
                <button
                  onClick={prev}
                  className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition shadow-xs"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                </button>
                <span className="text-xs font-semibold text-slate-500 px-2">
                  {currentIndex + 1} / {testimonials.length}
                </span>
                <button
                  onClick={next}
                  className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition shadow-xs"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
