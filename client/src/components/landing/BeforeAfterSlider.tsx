import React, { useState } from 'react';
import { Sparkles, ArrowLeftRight, CheckCircle, ShieldCheck } from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

interface CaseStudy {
  id: string;
  categoryAr: string;
  categoryEn: string;
  titleAr: string;
  titleEn: string;
  procedureAr: string;
  procedureEn: string;
  durationAr: string;
  durationEn: string;
  doctorAr: string;
  doctorEn: string;
  descriptionAr: string;
  descriptionEn: string;
  beforeImg: string;
  afterImg: string;
  patientQuoteAr: string;
  patientQuoteEn: string;
}

const cases: CaseStudy[] = [
  {
    id: 'case-orthodontics',
    categoryAr: '📐 تقويم الأسنان وتعديل العضة',
    categoryEn: 'Orthodontic Alignment',
    titleAr: 'تعديل اصطفاف الأسنان وتزاحم الفكين بالتقويم الشفاف',
    titleEn: 'Orthodontic Alignment & Anterior Crowding Correction',
    procedureAr: 'قوالب تقويمية شفافة رقمية بدون خلع أي سن دائم',
    procedureEn: 'Digital 3D Clear Aligner System (Non-Extraction)',
    durationAr: '8 أشهر (متابعة دورية)',
    durationEn: '8 Months (Periodic Reviews)',
    doctorAr: 'د. إسلام أشرف (طبيب مساعد)',
    doctorEn: 'Dr. Eslam Ashraf (Assistant Dentist)',
    descriptionAr: 'حالة تعاني من تزاحم حاد في القواطع العلوية والسفلية وصعوبة في تنظيف الأسنان. تم تخطيط العلاج رقمياً وتصحيح العضة وتنسيق الأسنان بدقة بدون خلع أي أسنان دائمة.',
    descriptionEn: 'Severe anterior crowding and deep bite discrepancy. Corrected alignment smoothly and widened the dental arch without tooth extraction using 3D digital planning.',
    beforeImg: '/images/cases/ortho-before.jpg',
    afterImg: '/images/cases/ortho-after.jpg',
    patientQuoteAr: '“التقويم مكنش باين نهائي ومحدش لاحظ إني لابس قوالب، ودكتور إسلام كان متابع معايا أول بأول وأسناني اتعدلت تماماً!”',
    patientQuoteEn: '“Completely discreet. Nobody noticed I was wearing aligners, and Dr. Eslam followed up meticulously!”',
  },
  {
    id: 'case-whitening',
    categoryAr: '✨ تبييض الأسنان بالليزر',
    categoryEn: 'Laser Teeth Whitening',
    titleAr: 'تبييض احترافي بالليزر في جلسة واحدة (فارق 8 درجات)',
    titleEn: 'In-Clinic Laser Teeth Whitening (8 Shades Lighter)',
    procedureAr: 'تبييض ليزري طبي بارد مع حماية المينا وعلاج الحساسية',
    procedureEn: 'Medical Cold Laser Whitening + Gum & Enamel Shield',
    durationAr: 'جلسة واحدة (60 دقيقة فقط)',
    durationEn: 'Single 60-Minute Session',
    doctorAr: 'د. تامر الليثي & د. دينا (طبيبة مساعدة)',
    doctorEn: 'Dr. Tamer El Leithy & Dr. Dina (Assistant Dentist)',
    descriptionAr: 'حالة تعاني من تصبغات عميقة واصفرار حاد ناتج عن التدخين والقهوة. تم تطبيق جل تبييض متطور بتقنية الليزر فتح لون الأسنان 8 درجات ناصعة في 60 دقيقة فقط وبأمان تام.',
    descriptionEn: 'Deep intrinsic coffee and nicotine staining safely dissolved using medical laser light, lifting enamel by 8 shades with zero pain or post-treatment sensitivity.',
    beforeImg: '/images/cases/whitening-before.jpg',
    afterImg: '/images/cases/whitening-after.jpg',
    patientQuoteAr: '“فرق خيالي في ساعة واحدة بس! سناني رجعت بيضاء وبتلمع من غير أي وجع نهائي، شكراً لأحسن دكاترة!”',
    patientQuoteEn: '“Incredible results in only one hour! My teeth are brighter than ever without any toothache or sensitivity.”',
  },
  {
    id: 'case-implants',
    categoryAr: '🦷 زراعة الأسنان الألمانية',
    categoryEn: 'Precision Dental Implants',
    titleAr: 'زراعة فورية موجهة رقمياً لسن أمامي مكسور مع تاج تجميلي',
    titleEn: 'Computer-Guided Immediate Anterior Dental Implant',
    procedureAr: 'غرسة تيتانيوم ألمانية + تاج زركونيا تجميلي في نفس اليوم',
    procedureEn: 'German Titanium Implant + Custom Zirconia Crown',
    durationAr: 'زراعة فورية في نفس اليوم (بدون ألم)',
    durationEn: 'Immediate Guided Placement on Same Day',
    doctorAr: 'د. تامر الليثي (استشاري العيادة)',
    doctorEn: 'Dr. Tamer El Leithy (Senior Consultant)',
    descriptionAr: 'كسر مفاجئ في جذر السن الأمامي. تم خلع الجذر بدون ألم وتثبيت غرسة تيتانيوم ألمانية موجهة ثلاثية الأبعاد مع تاج مؤقت فوري بنفس الجلسة لتفادي أي فراغ في الابتسامة.',
    descriptionEn: 'Traumatic fracture of front anterior tooth. Guided immediate implant placement with a customized aesthetic crown in the exact same session.',
    beforeImg: '/images/cases/implant-before.jpg',
    afterImg: '/images/cases/implant-after.jpg',
    patientQuoteAr: '“مفيش أي ألم أثناء الزراعة نهائي، وشكل السن وقوته زي أسناني الطبيعية تماماً. تسلم إيدك يا دكتور تامر!”',
    patientQuoteEn: '“Zero surgical pain. It looks and feels just like the tooth I was born with. Thank you Dr. Tamer!”',
  },
  {
    id: 'case-veneers',
    categoryAr: '💎 ابتسامة هوليوود (فينير)',
    categoryEn: 'Hollywood Smile Veneers',
    titleAr: 'تجميل الابتسامة بعدسات فينير إيماكس الألمانية فائقة النقاء',
    titleEn: 'Full Arch Porcelain Veneer Smile Makeover',
    procedureAr: '8 عدسات فينير إيماكس فائقة النقاء (0.3 مم)',
    procedureEn: '8 E.max Handcrafted Porcelain Veneers',
    durationAr: 'جلستان فقط (خلال 10 أيام)',
    durationEn: '2 Appointments (10 Days total)',
    doctorAr: 'د. تامر الليثي (استشاري تجميل الأسنان)',
    doctorEn: 'Dr. Tamer El Leithy (Cosmetic Consultant)',
    descriptionAr: 'حالة تعاني من تصبغات عنيدة وتآكل الحواف وفراغات بارزة. تم تصميم الابتسامة رقمياً DSD وتركيب عدسات إيماكس متناسقة مع ملامح الوجه ولون البشرة بدقة بالغة.',
    descriptionEn: 'Patient presented with severe staining, enamel wear, and uneven incisal edges. Minimally invasive preparation restored golden facial proportion and natural luminosity.',
    beforeImg: '/images/cases/veneers-before.jpg',
    afterImg: '/images/cases/veneers-after.jpg',
    patientQuoteAr: '“مكنتش بعرف أضحك وسني يبان من سنين، دكتور تامر رجعلي ثقتي في نفسي بأجمل ابتسامة طبيعية!”',
    patientQuoteEn: '“I had not smiled with my teeth showing for years. Dr. Tamer gave me my confidence back with a completely natural smile!”',
  },
  {
    id: 'case-bonding',
    categoryAr: '🌿 ترميم وحشوات تجميلية',
    categoryEn: 'Cosmetic Bonding',
    titleAr: 'ترميم كسور وتآكل الأسنان الأمامية بالحشو التجميلي المجهري',
    titleEn: 'Direct Composite Aesthetic Bonding & Chipped Tooth Restoration',
    procedureAr: 'حشوات نانو-كومبوزيت مجهرية متعددة الطبقات مطابقة للمينا',
    procedureEn: 'Layered Nano-Hybrid Aesthetic Composite Restoration',
    durationAr: 'جلسة واحدة (45 دقيقة)',
    durationEn: 'Single 45-Minute Session',
    doctorAr: 'د. دينا (طبيبة مساعدة)',
    doctorEn: 'Dr. Dina (Assistant Dentist)',
    descriptionAr: 'كسر في زاوية القاطع الأمامي مع حساسية في الأطراف. تم بناء السن وتشكيل طبقات الكومبوزيت لتماثل المينا الطبيعية في شفافيتها وتدرج لونها خلال جلسة واحدة.',
    descriptionEn: 'Direct cosmetic restoration for fractured incisal corner using biomimetic nano-composite layering, recreating natural tooth anatomy and translucency.',
    beforeImg: '/images/cases/bonding-before.jpg',
    afterImg: '/images/cases/bonding-after.jpg',
    patientQuoteAr: '“السن اتكسر فجأة وكنت متضايق جداً، دكتورة دينا صلحته في نفس اليوم ومحدش قدر يفرق بينه وبين السن الأصلي!”',
    patientQuoteEn: '“My tooth chipped and I was so self-conscious. Dr. Dina fixed it flawlessly in one visit!”',
  },
];

export const BeforeAfterSlider: React.FC = () => {
  const { language } = useClinicStore();
  const t = translations[language];

  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50);

  const activeCase = cases[activeCaseIndex];
  const caseTitle = language === 'ar' ? activeCase.titleAr : activeCase.titleEn;
  const caseProcedure = language === 'ar' ? activeCase.procedureAr : activeCase.procedureEn;
  const caseDuration = language === 'ar' ? activeCase.durationAr : activeCase.durationEn;
  const caseDoctor = language === 'ar' ? activeCase.doctorAr : activeCase.doctorEn;
  const caseDescription = language === 'ar' ? activeCase.descriptionAr : activeCase.descriptionEn;
  const caseQuote = language === 'ar' ? activeCase.patientQuoteAr : activeCase.patientQuoteEn;

  return (
    <section id="transformations" className="py-20 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse px-3.5 py-1 rounded-full bg-cyanAccent-500/10 border border-cyanAccent-500/20 text-cyanAccent-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-cyanAccent-400 mr-1.5 ml-1.5" />
            <span>{t.beforeAfter.eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t.beforeAfter.title}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {t.beforeAfter.subtitle}
          </p>

          {/* Case Picker Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-6">
            {cases.map((c, idx) => {
              const isCurrent = activeCaseIndex === idx;
              const tabTitle = language === 'ar' ? c.categoryAr : c.categoryEn;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveCaseIndex(idx);
                    setSliderPosition(50);
                  }}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
                    isCurrent
                      ? 'bg-gradient-to-r from-dental-500 to-cyanAccent-500 text-white shadow-lg shadow-cyanAccent-500/25 ring-2 ring-cyanAccent-400/40'
                      : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <span>{tabTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Comparison Component */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Slider Visual Container (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 select-none group">
              
              {/* After Image (Full background) */}
              <img
                src={activeCase.afterImg}
                alt="After Dental Treatment"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4 bg-emerald-600/90 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-md z-10">
                {t.beforeAfter.after}
              </div>

              {/* Before Image (Clipped with polygon) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
              >
                <img
                  src={activeCase.beforeImg}
                  alt="Before Dental Treatment"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4 bg-slate-900/90 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-200 shadow-md z-10">
                  {t.beforeAfter.before}
                </div>
              </div>

              {/* Slider Divider Line */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_12px_rgba(0,0,0,0.7)] z-20"
                style={{ left: `${sliderPosition}%` }}
              >
                {/* Drag Handle Button */}
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-2xl border-2 border-slate-200">
                  <ArrowLeftRight className="w-5 h-5 text-dental-600" />
                </div>
              </div>

              {/* Invisible native range input overlay for accessible dragging and touch */}
              <input
                type="range"
                min="0"
                max="100"
                value={sliderPosition}
                onChange={(e) => setSliderPosition(Number(e.target.value))}
                aria-label="Before and After comparison slider"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
              />
            </div>
            
            <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center space-x-1 rtl:space-x-reverse">
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyanAccent-400 mr-1 ml-1" />
              <span>{t.beforeAfter.dragNote}</span>
            </p>
          </div>

          {/* Case Narrative & Patient Feedback (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyanAccent-400">
                {caseDoctor}
              </span>
              <h3 className="text-2xl font-bold text-white leading-snug">
                {caseTitle}
              </h3>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {caseDescription}
            </p>

            {/* Quick Case Specs */}
            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">{t.beforeAfter.procedure}:</span>
                <span className="text-white font-medium text-right rtl:text-left">{caseProcedure}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.beforeAfter.duration}:</span>
                <span className="text-cyanAccent-300 font-medium">{caseDuration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.beforeAfter.doctor}:</span>
                <span className="text-white font-medium">{caseDoctor}</span>
              </div>
            </div>

            {/* Quote */}
            <div className="p-4 border-l-2 rtl:border-l-0 rtl:border-r-2 border-cyanAccent-500 bg-slate-800/40 rounded-r-xl rtl:rounded-r-none rtl:rounded-l-xl">
              <p className="text-xs sm:text-sm italic text-slate-200">
                {caseQuote}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

