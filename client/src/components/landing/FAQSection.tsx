import React from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';

interface FAQItem {
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
}

const faqs: FAQItem[] = [
  {
    questionEn: 'How does real-time online appointment booking work?',
    questionAr: 'كيف يعمل نظام حجز المواعيد الفوري عبر الموقع؟',
    answerEn: 'Our dynamic scheduling engine verifies doctor shifts and real-time room availability instantly. Once you select Dr. Tamer El Leithy or Dr. Eslam Ashraf and an open time slot, that slot is instantly reserved to prevent any double-booking. You receive an immediate confirmed Booking Reference code and calendar reminder.',
    answerAr: 'يقوم نظام الحجز الذكي بالربط اللحظي مع جدول مواعيد دكتور تامر الليثي ودكتور إسلام أشرف لمنع أي تعارض أو حجز مزدوج. بمجرد اختيار الموعد المناسب، يتم تأكيد الحجز فوراً وإصدار كود حجز ورسالة تأكيد على هاتفك.',
  },
  {
    questionEn: 'Where is the clinic located and is parking available?',
    questionAr: 'أين تقع العيادة بالتحديد وهل تتوفر أماكن لركن السيارات؟',
    answerEn: 'The clinic is conveniently located at: Cairo - Al-Salam City - Masaken Al-Qahira (Waw) - Directly opposite Santos Sports Club. Ample, safe street and lot parking is available right in front of the clinic entrance.',
    answerAr: 'تقع عيادتنا بموقع متميز وسهل الوصول في: القاهرة - مدينة السلام - مساكن القاهرة ( و ) - أمام نادي سانتوس الرياضي مباشرة. وتتوفر مساحات واسعة وآمنة لركن السيارات أمام مدخل العيادة.',
  },
  {
    questionEn: 'What are the clinic working hours and doctor availability?',
    questionAr: 'ما هي مواعيد عمل العيادة وساعات تواجد الأطباء؟',
    answerEn: 'The clinic opens daily from 4:00 PM to 10:00 PM (Mondays & Thursdays from 2:00 PM to 7:00 PM). Friday is dedicated exclusively to Dr. Dina from 5:00 PM to 9:00 PM. Dr. Tamer El Leithy is available daily, Dr. Dina on Mon, Wed, Thu (2-10 PM) & Fri (5-9 PM), and Dr. Eslam Ashraf on Sat, Sun, and Tue from 5:00 PM to 10:00 PM.',
    answerAr: 'تفتح العيادة أبوابها يومياً من الساعة 4:00 عصراً حتى 10:00 مساءً، ما عدا يومي الاثنين والخميس من 2:00 ظهراً حتى 7:00 مساءً، ويوم الجمعة مخصص حصرياً لعيادة دكتورة دينا من 5:00م إلى 9:00م. يتواجد د. تامر الليثي طوال أيام العمل، ودكتورة دينا (طبيبة مساعدة) أيام الاثنين والأربعاء والخميس والجمعة، ود. إسلام أشرف (طبيب مساعد) أيام السبت والأحد والثلاثاء.',
  },
  {
    questionEn: 'Do you offer painless anesthesia and modern sedation dentistry?',
    questionAr: 'هل يتوفر تخدير موضعي حديث وعلاج بدون ألم للمرضى الذين يخشون طبيب الأسنان؟',
    answerEn: 'Absolutely. We specialize in comfortable, pain-free dental care using modern computer-assisted local anesthesia and gentle techniques for anxiety-free root canals, extractions, and cosmetic procedures.',
    answerAr: 'بالتأكيد! نعتمد أحدث تقنيات التخدير الموضعي المتطور وبدون ألم، مع استخدام أجهزة رقمية حديثة تضمن لك جلسة علاجية هادئة ومريحة تماماً وبدون أي توتر.',
  },
  {
    questionEn: 'What should I do in case of acute dental emergencies or severe tooth pain?',
    questionAr: 'ماذا أفعل في حالة طوارئ الأسنان أو الألم الحاد والمفاجئ؟',
    answerEn: 'Please contact our clinic hotlines immediately at 01155518321 or 01224032936. We prioritize emergency triage for severe pain, tooth fractures, or swelling with same-day emergency relief.',
    answerAr: 'يرجى الاتصال فوراً بأرقام طوارئ العيادة على 01155518321 أو 01224032936. يتم استقبال حالات الألم الشديد أو الكسور المفاجئة فوراً لتقديم الرعاية العاجلة وتسكين الألم في نفس اليوم.',
  },
];

export const FAQSection: React.FC = () => {
  const { language } = useClinicStore();
  const t = translations[language];

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center space-y-3 mb-14">
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1 rounded-full bg-dental-100 text-dental-800 text-xs font-semibold">
            <HelpCircle className="w-3.5 h-3.5 text-dental-600" />
            <span>{t.faq.eyebrow}</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.faq.title}
          </h2>
          <p className="text-sm text-slate-600">
            {t.faq.subtitle}
          </p>
        </div>

        {/* Semantic native details and summary accordion */}
        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const question = language === 'ar' ? faq.questionAr : faq.questionEn;
            const answer = language === 'ar' ? faq.answerAr : faq.answerEn;

            return (
              <details
                key={i}
                name="clinic-faqs"
                className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-xs transition-all duration-200 open:shadow-md open:border-dental-300"
              >
                <summary className="flex items-center justify-between cursor-pointer font-bold text-slate-900 text-sm sm:text-base list-none focus:outline-none focus-visible:ring-2 focus-visible:ring-dental-500 rounded-lg">
                  <span>{question}</span>
                  <span className="ml-4 rtl:ml-0 rtl:mr-4 flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 group-open:bg-dental-50 flex items-center justify-center text-slate-500 group-open:text-dental-600 transition-transform duration-200 group-open:rotate-180">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </summary>
                <div className="mt-3.5 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {answer}
                </div>
              </details>
            );
          })}
        </div>

      </div>
    </section>
  );
};
