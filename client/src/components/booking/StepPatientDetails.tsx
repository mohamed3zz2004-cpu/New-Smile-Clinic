import { clinicDate } from '../../utils/clinicTime';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useClinicStore } from '../../store/useClinicStore';
import { api } from '../../services/api';
import { translations, formatPrice, isConsultationService } from '../../i18n/translations';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Shield, 
  AlertTriangle, 
  ArrowLeft, 
  ArrowRight,
  Loader2, 
  CheckCircle2,
  FileText,
  Sparkles 
} from 'lucide-react';

const formSchema = z.object({
  firstName: z.string().trim().max(100).min(2, 'الاسم الأول مطلوب (حرفين على الأقل) / First name required'),
  lastName: z.string().trim().max(100).min(2, 'اسم العائلة مطلوب / Last name required'),
  email: z.string().email('يرجى إدخال بريد إلكتروني صحيح / Valid email required'),
  phone: z.string().trim().max(30).regex(/^[+0-9 ()-]+$/, 'رقم الهاتف غير صالح / Invalid phone').min(7, 'يرجى إدخال رقم هاتف صحيح / Valid phone required'),
  dateOfBirth: z.iso.date('تاريخ الميلاد مطلوب / Date of birth required'),
  gender: z.enum(['Female', 'Male', 'Other']),
  insuranceProvider: z.string().optional(),
  insurancePolicyNo: z.string().optional(),
  allergies: z.string().optional(),
  notes: z.string().max(500, 'الملاحظات لا تتعدى 500 حرف').optional(),
  isEmergency: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

export const StepPatientDetails: React.FC = () => {
  const { 
    selectedService, 
    selectedDentist, 
    selectedDate, 
    selectedTimeSlot, 
    setBookingStep, 
    setLastConfirmedBooking,
    addToast,
    refreshAppointments,
    refreshInvoices,
    language,
    currency
  } = useClinicStore();
  const t = translations[language];

  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'Female',
      insuranceProvider: '',
      insurancePolicyNo: '',
      allergies: '',
      notes: '',
      isEmergency: false,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!selectedService || !selectedDentist || !selectedDate || !selectedTimeSlot) {
      setSubmissionError(language === 'ar' ? 'بيانات الحجز غير مكتملة، يرجى مراجعة الخطوات السابقة.' : 'Missing appointment selection details. Please review your choices.');
      return;
    }

    setSubmitting(true);
    setSubmissionError(null);

    const allergyList = values.allergies
      ? values.allergies.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    try {
      const response = await api.createAppointment({
        dentistId: selectedDentist.id,
        serviceId: selectedService.id,
        appointmentDate: selectedDate,
        timeSlot: selectedTimeSlot,
        isEmergency: values.isEmergency,
        notes: values.notes,
        patient: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          dateOfBirth: values.dateOfBirth,
          gender: values.gender,
          insuranceProvider: values.insuranceProvider,
          insurancePolicyNo: values.insurancePolicyNo,
          allergies: allergyList,
        },
      });

      // Save confirmation into store
      setLastConfirmedBooking(response);
      addToast({
        type: 'success',
        title: language === 'ar' ? 'تم تأكيد الحجز بنجاح' : 'Appointment Confirmed',
        message: language === 'ar' ? `رقم الحجز: #${response.appointment.bookingReference}` : `Booking #${response.appointment.bookingReference} reserved successfully!`,
      });

      await Promise.all([refreshAppointments(), refreshInvoices()]);

      // Move to Step 5: Confirmation
      setBookingStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Failed to create appointment:', err);
      setSubmissionError(err.message || (language === 'ar' ? 'تعذر إتمام الحجز. ربما تم حجز الموعد لتوه.' : 'Failed to book appointment. The slot may have just been reserved.'));
    } finally {
      setSubmitting(false);
    }
  };

  const serviceName = selectedService
    ? (language === 'ar' && selectedService.nameAr ? selectedService.nameAr : selectedService.name)
    : '';

  const doctorName = selectedDentist
    ? (language === 'ar' && selectedDentist.nameAr ? selectedDentist.nameAr : selectedDentist.name)
    : '';

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">{t.booking.step4Title}</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          {t.booking.step4Sub}
        </p>
      </div>

      {/* Appointment Summary Capsule */}
      <div className="bg-slate-100/90 rounded-2xl p-4 border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <span className="text-slate-500 block">{language === 'ar' ? 'الإجراء المطلوب:' : 'Procedure:'}</span>
          <span className="font-bold text-slate-900 truncate block">{serviceName}</span>
        </div>
        <div>
          <span className="text-slate-500 block">{language === 'ar' ? 'الطبيب:' : 'Doctor:'}</span>
          <span className="font-bold text-slate-900 truncate block">{doctorName}</span>
        </div>
        <div>
          <span className="text-slate-500 block">{language === 'ar' ? 'اليوم والوقت:' : 'Date & Time:'}</span>
          <span className="font-bold text-dental-700 block" dir="ltr">{selectedDate} @ {selectedTimeSlot}</span>
        </div>
        <div>
          <span className="text-slate-500 block">
            {isConsultationService(selectedService) 
              ? (language === 'ar' ? 'سعر الكشف:' : 'Exam Fee:') 
              : (language === 'ar' ? 'تكلفة الإجراء:' : 'Procedure Fee:')}
          </span>
          <span className="font-bold block">
            {selectedService ? (
              isConsultationService(selectedService) ? (
                <span className="text-emerald-700 font-black">{formatPrice(selectedService.price, currency, language)}</span>
              ) : (
                <span className="text-cyanAccent-950 text-xs font-bold bg-cyanAccent-50 px-2 py-0.5 rounded-lg border border-cyanAccent-200 inline-flex items-center gap-1 shadow-xs">
                  <Sparkles className="w-3 h-3 text-cyanAccent-600 shrink-0" />
                  <span>{t.servicesSection.priceOnExam}</span>
                </span>
              )
            ) : ''}
          </span>
        </div>
      </div>

      {submissionError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2 rtl:space-x-reverse">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{submissionError}</span>
        </div>
      )}

      {/* Validated Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        
        {/* Contact details */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center">
            <User className="w-4 h-4 mr-1.5 rtl:mr-0 rtl:ml-1.5 text-dental-600" />
            <span>{language === 'ar' ? 'البيانات الشخصية ومعلومات الاتصال' : 'Personal & Contact Info'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.firstName}
              </label>
              <input
                id="firstName"
                type="text"
                autoComplete="given-name"
                {...register('firstName')}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                  errors.firstName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-dental-400'
                }`}
                placeholder={language === 'ar' ? 'مثال: أحمد' : 'e.g. Eleanor'}
              />
              {errors.firstName && <p className="text-[11px] text-rose-500 mt-1">{errors.firstName.message}</p>}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.lastName}
              </label>
              <input
                id="lastName"
                type="text"
                autoComplete="family-name"
                {...register('lastName')}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                  errors.lastName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-dental-400'
                }`}
                placeholder={language === 'ar' ? 'مثال: محمود' : 'e.g. Patterson'}
              />
              {errors.lastName && <p className="text-[11px] text-rose-500 mt-1">{errors.lastName.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.email}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  {...register('email')}
                  className={`w-full pl-9 pr-3.5 rtl:pl-3.5 rtl:pr-9 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.email ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-dental-400'
                  }`}
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.phone}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  {...register('phone')}
                  className={`w-full pl-9 pr-3.5 rtl:pl-3.5 rtl:pr-9 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.phone ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-dental-400'
                  }`}
                  placeholder="01155518321"
                />
              </div>
              {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.birthDate}
              </label>
              <input
                id="dateOfBirth"
                type="date"
                autoComplete="bday"
                max={clinicDate()}
                required
                {...register('dateOfBirth')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
              />
              {errors.dateOfBirth && <p className="text-xs text-rose-500">{errors.dateOfBirth.message}</p>}
            </div>

            <div>
              <label htmlFor="gender" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.gender}
              </label>
              <select
                id="gender"
                {...register('gender')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-dental-400"
              >
                <option value="Female">{t.booking.female}</option>
                <option value="Male">{t.booking.male}</option>
                <option value="Other">{t.booking.other}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Insurance & Medical Details */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center">
            <Shield className="w-4 h-4 mr-1.5 rtl:mr-0 rtl:ml-1.5 text-dental-600" />
            <span>{language === 'ar' ? 'التأمين الطبي والحالة الصحية' : 'Insurance & Medical Health'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="insuranceProvider" className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'ar' ? 'شركة التأمين الطبي (اختياري)' : 'Dental Insurance Carrier (Optional)'}
              </label>
              <input
                id="insuranceProvider"
                type="text"
                {...register('insuranceProvider')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
                placeholder={language === 'ar' ? 'مثال: أكسل، مصر للتأمين، كير بلس' : 'e.g. AXA, MetLife, Bupa'}
              />
            </div>

            <div>
              <label htmlFor="insurancePolicyNo" className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'ar' ? 'رقم الكارنيه أو الوثيقة (اختياري)' : 'Policy / Member ID (Optional)'}
              </label>
              <input
                id="insurancePolicyNo"
                type="text"
                {...register('insurancePolicyNo')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
                placeholder="DLT-10294"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="allergies" className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'ar' ? 'حساسية الأدوية أو أمراض مزمنة إن وجدت (مفصولة بفواصل)' : 'Known Drug Allergies or Medical Conditions (comma-separated)'}
              </label>
              <input
                id="allergies"
                type="text"
                {...register('allergies')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
                placeholder={language === 'ar' ? 'مثال: حساسية بنسلين، ضغط، سكر (أو اترك فارغاً)' : 'e.g. Penicillin, Latex, Local Anesthetics (or leave blank if none)'}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.booking.notes}
              </label>
              <textarea
                id="notes"
                rows={3}
                {...register('notes')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-400"
                placeholder={language === 'ar' ? 'صف أي أعراض أو حساسية بالأسنان أو شكوى تود إخبار الطبيب بها...' : 'Describe any symptoms, tooth sensitivity, or specific aesthetic goals...'}
              />
            </div>
          </div>
        </div>


        {/* Navigation / Submit Footer */}
        <div className="pt-4 flex items-center justify-between border-t border-slate-100">
          <button
            type="button"
            onClick={() => setBookingStep(3)}
            className="inline-flex items-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
          >
            {language === 'ar' ? (
              <>
                <ArrowRight className="w-4 h-4 ml-1.5" />
                <span>العودة للمواعيد</span>
              </>
            ) : (
              <>
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                <span>Back to Time Slots</span>
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center px-7 py-3.5 rounded-xl bg-gradient-to-r from-dental-600 to-cyanAccent-600 text-white font-bold text-xs sm:text-sm hover:from-dental-700 hover:to-cyanAccent-700 disabled:opacity-50 transition shadow-lg shadow-dental-500/25"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 animate-spin" />
                <span>{language === 'ar' ? 'جاري تأكيد وتسجيل الحجز...' : 'Confirming Booking...'}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                <span>{t.booking.confirmReservation}</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
