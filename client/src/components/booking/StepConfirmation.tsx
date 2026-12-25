import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useClinicStore } from '../../store/useClinicStore';
import { api } from '../../services/api';
import { translations, formatPrice, isConsultationService } from '../../i18n/translations';
import { 
  CheckCircle2, 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  Download, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  MapPin,
  Share2,
  Mail,
  Send,
  Eye,
  X,
  Loader2 
} from 'lucide-react';

export const StepConfirmation: React.FC = () => {
  const { 
    lastConfirmedBooking, 
    setActiveView, 
    resetBooking, 
    setActivePatientId,
    language,
    currency
  } = useClinicStore();
  const t = translations[language];

  useEffect(() => {
    // Launch celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0284c7', '#06b6d4', '#10b981', '#38bdf8'],
    });
  }, []);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [mailStatus, setMailStatus] = useState(lastConfirmedBooking?.emailStatus);
  const { addToast } = useClinicStore();

  if (!lastConfirmedBooking) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-sm text-slate-500">
          {language === 'ar' ? 'لم يتم العثور على حجز حالي.' : 'No recent booking found.'}
        </p>
        <button
          onClick={resetBooking}
          className="px-5 py-2.5 rounded-xl bg-dental-600 text-white text-xs font-bold"
        >
          {t.booking.bookAnother}
        </button>
      </div>
    );
  }

  const { appointment, patient, invoice } = lastConfirmedBooking;


  const handleResendEmail = async () => {
    setIsResending(true);
    try {
      const { status } = await api.resendBookingEmail(appointment.id);
      setMailStatus(status);
      if (status === 'failed') throw new Error(language === 'ar' ? 'تعذر إرسال البريد' : 'Delivery failed');
      if (status === 'simulated') {
        addToast({ type: 'info', title: language === 'ar' ? 'وضع تجريبي' : 'Demo mode',
          message: language === 'ar' ? 'لم يتم إرسال بريد فعلي.' : 'No email was sent.' });
        return;
      }
      addToast({
        type: 'success',
        title: language === 'ar' ? 'تم إرسال الإيميل' : 'Email Sent',
        message: language === 'ar' 
          ? `تم إرسال رسالة التأكيد مجدداً إلى ${appointment.patientEmail}`
          : `Confirmation email resent to ${appointment.patientEmail}`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: language === 'ar' ? 'فشل الإرسال' : 'Send Failed',
        message: err.message || 'Error resending email',
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleGoToPortal = () => {
    setActivePatientId(patient.id);
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate .ics calendar download
  const handleDownloadIcs = () => {
    const startTime = `${appointment.appointmentDate.replace(/-/g, '')}T${appointment.timeSlot.replace(':', '')}00`;
    const endTime = new Date(Date.parse(appointment.appointmentDate + 'T' + appointment.timeSlot + ':00Z') + appointment.durationMinutes * 60000)
      .toISOString().slice(0, 19).replace(/[-:]/g, '');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//New Smile Dental Clinic Cairo//AR',
      'BEGIN:VEVENT',
      `UID:${appointment.id}@newsmile-cairo.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;TZID=Africa/Cairo:${startTime}`,
      `DTEND;TZID=Africa/Cairo:${endTime}`,
      `SUMMARY:Dental Appointment: ${appointment.serviceName} with ${appointment.dentistName}`,
      `DESCRIPTION:Appointment Reference: ${appointment.bookingReference}\\nDoctor: ${appointment.dentistName}\\nService: ${appointment.serviceName}\\nPhones: 01155518321 / 01224032936`,
      'LOCATION:القاهرة - مدينة السلام - مساكن القاهرة ( و ) - امام نادي سانتوس الرياضي',
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `NewSmile-${appointment.bookingReference}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(link.href);
  };

  const formattedDate = new Date(appointment.appointmentDate + 'T00:00:00').toLocaleDateString(
    language === 'ar' ? 'ar-EG' : 'en-US',
    { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Success Banner */}
      <div className="bg-gradient-to-tr from-dental-600 via-dental-500 to-cyanAccent-600 rounded-3xl p-8 text-white text-center shadow-xl space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center border border-white/30">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>

        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/25 text-white mb-2">
            {language === 'ar' ? 'الحالة: مؤكد ومحجوز' : `Status: ${appointment.status}`}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black">
            {t.booking.step5Title}
          </h2>
          <p className="text-xs sm:text-sm text-cyanAccent-100 max-w-md mx-auto mt-1">
            {language === 'ar' ? 'احتفظ برقم الحجز للمراجعة مع العيادة.' : 'Keep your booking reference for your visit.'}
          </p>
        </div>

        {/* Reference Code Box */}
        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 max-w-xs mx-auto border border-white/20">
          <p className="text-[11px] uppercase tracking-wider text-cyanAccent-100">{t.booking.bookingRef}</p>
          <p className="text-2xl font-black tracking-widest text-white mt-0.5" dir="ltr">
            {appointment.bookingReference}
          </p>
        </div>
      </div>

      {/* Email Dispatch Notification Card */}
      <div className="bg-emerald-50/90 border border-emerald-200 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5 rtl:space-x-reverse">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200 shadow-xs">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <p className="text-xs font-bold text-emerald-950">
                {language === 'ar' ? 'بريد تأكيد الحجز' : 'Booking email'}
              </p>
              <span className="inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-800">
                {mailStatus === 'sent' ? (language === 'ar' ? 'تم الإرسال ✓' : 'Sent ✓')
                  : mailStatus === 'simulated' ? (language === 'ar' ? 'محاكاة فقط، لم يُرسل بريد' : 'Demo only, no email sent')
                  : (language === 'ar' ? 'تعذر الإرسال' : 'Delivery failed')}
              </span>
            </div>
            <p className="text-xs text-emerald-800 font-mono font-semibold mt-0.5 select-all" dir="ltr">
              {appointment.patientEmail}
            </p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              {language === 'ar'
                ? 'تحتوي الرسالة على كود الحجز المرجعي، تفاصيل الموعد، وعنوان العيادة.'
                : 'Contains your booking reference code, procedure schedule, and clinic address.'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse shrink-0">
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100/60 border border-emerald-200 text-emerald-800 text-xs font-bold transition flex items-center space-x-1.5 rtl:space-x-reverse shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'معاينة الإيميل' : 'Preview Email'}</span>
          </button>

          <button
            onClick={handleResendEmail}
            disabled={isResending}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center space-x-1.5 rtl:space-x-reverse shadow-xs"
          >
            {isResending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{language === 'ar' ? 'إعادة إرسال' : 'Resend'}</span>
          </button>
        </div>
      </div>

      {/* Itemized Appointment Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-3">
          {language === 'ar' ? 'تفاصيل وملخص الحجز' : 'Appointment Summary'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div>
            <p className="text-slate-400">{language === 'ar' ? 'اسم المريض' : 'Patient Name'}</p>
            <p className="font-bold text-slate-900 mt-0.5">{appointment.patientName}</p>
          </div>

          <div>
            <p className="text-slate-400">{language === 'ar' ? 'الطبيب المعالج' : 'Treating Specialist'}</p>
            <p className="font-bold text-slate-900 mt-0.5">{appointment.dentistName}</p>
          </div>

          <div>
            <p className="text-slate-400">{language === 'ar' ? 'اليوم والميعاد' : 'Date & Reserved Time'}</p>
            <p className="font-bold text-dental-700 mt-0.5">
              {formattedDate} - {appointment.timeSlot}
            </p>
          </div>

          <div>
            <p className="text-slate-400">{language === 'ar' ? 'الإجراء المطلوب' : 'Service Scheduled'}</p>
            <p className="font-bold text-slate-900 mt-0.5">{appointment.serviceName}</p>
          </div>

          <div>
            <p className="text-slate-400">{language === 'ar' ? 'عنوان العيادة' : 'Clinic Location'}</p>
            <p className="font-semibold text-slate-800 mt-0.5 leading-relaxed">
              {t.address}
            </p>
          </div>

          <div>
            <p className="text-slate-400">
              {isConsultationService({ id: appointment.serviceId, name: appointment.serviceName })
                ? (language === 'ar' ? 'سعر الكشف الطبي والفاتورة' : 'Consultation Fee & Invoice')
                : (language === 'ar' ? 'تكلفة الخدمة والفاتورة' : 'Procedure Fee & Invoice')}
            </p>
            <p className="font-semibold text-slate-800 mt-0.5">
              {isConsultationService({ id: appointment.serviceId, name: appointment.serviceName })
                ? `${formatPrice(appointment.price, currency, language)} (${invoice.invoiceNumber})`
                : `${t.servicesSection.priceOnExam} (${invoice.invoiceNumber})`}
            </p>
          </div>
        </div>

        {appointment.notes && (
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            <span className="font-semibold text-slate-700">{language === 'ar' ? 'ملاحظات المريض:' : 'Patient Notes:'} </span>
            <span className="text-slate-600">{appointment.notes}</span>
          </div>
        )}

        {/* Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center gap-3 border-t border-slate-100">
          <button
            onClick={handleDownloadIcs}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
          >
            <Download className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 text-dental-600" />
            <span>{t.booking.downloadCalendar}</span>
          </button>

          <button
            onClick={handleGoToPortal}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl bg-dental-600 text-white hover:bg-dental-700 text-xs font-bold shadow-md shadow-dental-600/20 transition group"
          >
            <span>{t.booking.goToPortal}</span>
            {language === 'ar' ? (
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            ) : (
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            )}
          </button>
        </div>

        <div className="text-center pt-2">
          <button
            onClick={resetBooking}
            className="text-xs text-slate-500 hover:text-slate-800 underline font-medium"
          >
            {t.booking.bookAnother}
          </button>
        </div>

      </div>

      {/* Email Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between z-10">
              <div className="flex items-center space-x-2.5 rtl:space-x-reverse">
                <div className="w-8 h-8 rounded-xl bg-dental-100 text-dental-700 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {language === 'ar' ? 'معاينة رسالة تأكيد الحجز' : 'Confirmation Email Preview'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">To: {appointment.patientEmail}</p>
                </div>
              </div>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Email Message Content Frame */}
            <div className="p-6 bg-slate-100/60">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-start">
                
                {/* Email Header */}
                <div className="bg-gradient-to-r from-dental-600 to-cyanAccent-600 p-6 text-white text-center">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-white/20 text-[11px] font-bold mb-2">
                    تأكيد حجز موعد مؤكد ✓
                  </span>
                  <h4 className="text-lg font-black">عيادة نيو سمايل لطب وجراحة الأسنان</h4>
                  <p className="text-xs text-cyanAccent-100">New Smile Dental Clinic & Implant Center</p>
                </div>

                {/* Email Body */}
                <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700">
                  <p className="font-bold">
                    أهلاً بك <span className="text-dental-600">{appointment.patientName}</span>،
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    يسعدنا إبلاغك بأنه تم تأكيد حجز موعدك بنجاح لدى عيادتنا. تفاصيل الموعد:
                  </p>

                  {/* Reference */}
                  <div className="bg-cyanAccent-50 border border-dashed border-cyanAccent-300 rounded-xl p-3 text-center">
                    <p className="text-[10px] text-cyanAccent-700 font-bold uppercase">رقم الحجز المرجعي</p>
                    <p className="text-lg font-black text-cyanAccent-900 font-mono">#{appointment.bookingReference}</p>
                  </div>

                  {/* Table details */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">الطبيب المعالج:</span>
                      <span className="font-bold text-dental-700">{appointment.dentistName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">الخدمة:</span>
                      <span className="font-bold text-slate-800">{appointment.serviceName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">تاريخ الموعد:</span>
                      <span className="font-bold text-slate-800">{formattedDate}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">توقيت الكشف:</span>
                      <span className="font-bold text-slate-800">{appointment.timeSlot}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">
                        {isConsultationService({ id: appointment.serviceId, name: appointment.serviceName }) ? 'سعر الكشف الطبي:' : 'تكلفة الخدمة / الإجراء:'}
                      </span>
                      <span className="font-bold text-emerald-600">
                        {isConsultationService({ id: appointment.serviceId, name: appointment.serviceName }) ? `${appointment.price} جنيه مصري` : '«يُحدد السعر بعد الفحص الطبي»'}
                      </span>
                    </div>
                  </div>

                  {/* Clinic Address and phones */}
                  <div className="bg-slate-50 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed border border-slate-100">
                    <strong className="text-slate-800 block mb-1">عنوان العيادة:</strong>
                    القاهرة - مدينة السلام - مساكن القاهرة ( و ) - أمام نادي سانتوس الرياضي.<br />
                    <strong className="text-slate-800 inline-block mt-1">هواتف العيادة:</strong> 01155518321 / 01224032936
                  </div>
                </div>

                {/* Email Footer */}
                <div className="bg-slate-50 p-4 text-center border-t border-slate-100 text-[11px] text-slate-400">
                  جميع الحقوق محفوظة © 2026 عيادة نيو سمايل لطب وجراحة الأسنان
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                {language === 'ar' ? 'إغلاق المعاينة' : 'Close Preview'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
