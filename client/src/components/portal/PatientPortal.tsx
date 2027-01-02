import { cairoMinute, splitVisits } from '../../utils/clinicTime';
import React, { useState, useEffect } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { api } from '../../services/api';
import { Appointment, DentalRecord, Invoice, Patient } from '../../types';
import { RescheduleModal } from './RescheduleModal';
import { CancelModal } from './CancelModal';
import { DentalRecords } from './DentalRecords';
import { Prescriptions } from './Prescriptions';
import { PatientInvoices } from './PatientInvoices';
import { translations, formatPrice } from '../../i18n/translations';
import { 
  Calendar, 
  Clock, 
  User, 
  Activity, 
  Pill, 
  CreditCard, 
  ShieldAlert, 
  AlertCircle, 
  PlusCircle, 
  CheckCircle2,
  CalendarCheck,
  ChevronRight,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';

export const PatientPortal: React.FC = () => {
  const { 
    activePatientId, 
    setActiveView, 
    resetBooking,
    refreshAppointments,
    language,
    currency 
  } = useClinicStore();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'appointments' | 'records' | 'prescriptions' | 'billing'>('appointments');
  const [patientData, setPatientData] = useState<Patient | null>(null);
  const [patientRecords, setPatientRecords] = useState<DentalRecord[]>([]);
  const [myAppointments, setAppointments] = useState<Appointment[]>([]);
  const [myInvoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  // Fetch full details of current active patient
  const loadPatientData = () => {
    if (!activePatientId) return;
    setLoading(true);

    api.getPatientById(activePatientId)
      .then((res) => {
        setPatientData(res);
        setAppointments(res.appointments);
        setInvoices(res.invoices);
        setPatientRecords(res.records || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadPatientData();
  }, [activePatientId]);

  const [minute, setMinute] = useState(() => cairoMinute());
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      setMinute(cairoMinute());
      timer = window.setTimeout(refresh, 60_000 - Date.now() % 60_000);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const { upcoming: upcomingAppointments, history: pastAppointments } = splitVisits(myAppointments, minute);

  if (!activePatientId || (!loading && !patientData)) {
    return (
      <section className="mx-auto max-w-lg text-center py-20 px-5 space-y-5">
        <h1 className="text-2xl font-bold">{t.portal.title}</h1>
        <p>{language === 'ar'
          ? 'لا يوجد حجز متاح في الجلسة الحالية. بعد الحجز هتقدر تتابع آخر موعد من هنا. للاستعلام عن حجز سابق تواصل مع العيادة.'
          : 'No booking in this session. Your latest booking will appear here. Contact the clinic for earlier bookings.'}</p>
        <button className="rounded-xl bg-dental-600 text-white px-5 py-3" onClick={() => { resetBooking(); setActiveView('booking'); }}>
          {t.portal.bookNew}
        </button>
      </section>
    );
  }

  return (
    <section className="py-10 bg-slate-50 min-h-[calc(100vh-140px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Portal header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <button
                onClick={() => setActiveView('landing')}
                className="text-xs font-semibold text-slate-500 hover:text-dental-600 inline-flex items-center"
              >
                {language === 'ar' ? (
                  <>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    <span>الرئيسية</span>
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                    <span>Clinic Home</span>
                  </>
                )}
              </button>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-bold uppercase tracking-wider text-dental-600">
                {t.portal.title}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {t.portal.welcome} {patientData?.firstName || (language === 'ar' ? 'المريض' : 'Patient')}
            </h1>
          </div>

        </div>

        {/* Patient Clinical Intake Card */}
        {patientData && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                {language === 'ar' ? 'بيانات المريض' : 'Patient Details'}
              </p>
              <p className="text-base font-bold text-slate-900 mt-1">{patientData.firstName} {patientData.lastName}</p>
              <p className="text-xs text-slate-600 mt-0.5" dir="ltr">{patientData.email}</p>
              <p className="text-xs text-slate-600" dir="ltr">{patientData.phone}</p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                {language === 'ar' ? 'التغطية التأمينية' : 'Insurance Coverage'}
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {patientData.insuranceProvider || (language === 'ar' ? 'دفع مباشر / كاش' : 'Self-Pay / Direct')}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {patientData.insurancePolicyNo ? `Policy: ${patientData.insurancePolicyNo}` : (language === 'ar' ? 'بدون رقم وثيقة' : 'No policy number')}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                {language === 'ar' ? 'الحساسية والتنبيهات الطبية' : 'Allergies & Medical Alerts'}
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {patientData.allergies && patientData.allergies.length > 0 ? (
                  patientData.allergies.map((a, i) => (
                    <span key={i} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <ShieldAlert className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                      {a}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">
                    {language === 'ar' ? 'لا توجد حساسية دوائية مسجلة' : 'No known drug allergies reported'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                  {language === 'ar' ? 'حجز كشف جديد' : 'Schedule Next Visit'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {language === 'ar' ? 'بحاجة لتنظيف جير، استشارة أو زراعة؟' : 'Need a cleaning, checkup, or consultation?'}
                </p>
              </div>
              <button
                onClick={() => {
                  resetBooking();
                  setActiveView('booking');
                }}
                className="mt-2 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-dental-600 text-white font-bold text-xs hover:bg-dental-700 transition shadow-sm"
              >
                <PlusCircle className="w-4 h-4 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
                <span>{t.portal.bookNew}</span>
              </button>
            </div>
          </div>
        )}

        {/* Portal Tab Navigation */}
        <div className="flex items-center space-x-2 rtl:space-x-reverse border-b border-slate-200 pb-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'appointments'
                ? 'bg-dental-600 text-white shadow-md shadow-dental-600/20'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{t.portal.myAppointments} ({myAppointments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('records')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'records'
                ? 'bg-dental-600 text-white shadow-md shadow-dental-600/20'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>{t.portal.dentalRecords}</span>
          </button>

          <button
            onClick={() => setActiveTab('prescriptions')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'prescriptions'
                ? 'bg-dental-600 text-white shadow-md shadow-dental-600/20'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <Pill className="w-4 h-4" />
            <span>{t.portal.prescriptions}</span>
          </button>

          <button
            onClick={() => setActiveTab('billing')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'billing'
                ? 'bg-dental-600 text-white shadow-md shadow-dental-600/20'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>{t.portal.billing} ({myInvoices.length})</span>
          </button>
        </div>

        {/* Tab 1: Appointments */}
        {activeTab === 'appointments' && (
          <div className="space-y-8">
            
            {/* Upcoming Appointments */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 flex items-center">
                  <Clock className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 text-dental-600" />
                  <span>{t.portal.upcomingVisits} ({upcomingAppointments.length})</span>
                </h3>
              </div>

              {upcomingAppointments.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-slate-500 text-xs">
                  {language === 'ar' ? 'لا توجد مواعيد قادمة محجوزة. اضغط على "حجز كشف جديد" أعلاه.' : 'No upcoming visits scheduled. Click "Book New Visit" above to reserve an open slot.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingAppointments.map((apt) => {
                    const statusText = apt.status === 'Confirmed' ? t.portal.statusConfirmed : t.portal.statusPending;

                    return (
                      <div
                        key={apt.id}
                        className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:border-dental-300 transition flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              apt.status === 'Confirmed' ? 'badge-confirmed' : 'badge-pending'
                            }`}>
                              {statusText}
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-400" dir="ltr">
                              {apt.bookingReference}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-lg font-bold text-slate-900">{apt.serviceName}</h4>
                            <p className="text-xs text-dental-600 font-semibold mt-0.5">
                              {language === 'ar' ? 'الطبيب المعالج:' : 'Treating Doctor:'} {apt.dentistName}
                            </p>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                            <div className="flex items-center text-slate-800 font-semibold">
                              <Calendar className="w-4 h-4 text-dental-600 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
                              <span dir="ltr">{apt.appointmentDate}</span>
                            </div>
                            <div className="flex items-center text-slate-800 font-semibold">
                              <Clock className="w-4 h-4 text-dental-600 mr-1.5 rtl:mr-0 rtl:ml-1.5" />
                              <span dir="ltr">{apt.timeSlot}</span>
                            </div>
                          </div>

                          {apt.notes && (
                            <p className="text-xs text-slate-500 italic bg-white p-2 border border-slate-100 rounded-xl">
                              "{apt.notes}"
                            </p>
                          )}
                        </div>

                        {/* Reschedule & Cancel Actions */}
                        <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                          <button
                            onClick={() => setRescheduleTarget(apt)}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-dental-50 hover:bg-dental-100 text-dental-700 font-bold text-xs transition"
                          >
                            {t.portal.reschedule}
                          </button>
                          <button
                            onClick={() => setCancelTarget(apt)}
                            className="py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs transition"
                          >
                            {t.portal.cancel}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Past and closed appointments */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center">
                <CalendarCheck className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 text-slate-500" />
                <span>{t.portal.pastVisits} ({pastAppointments.length})</span>
              </h3>

              {pastAppointments.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center border border-slate-200 text-slate-400 text-xs">
                  {language === 'ar' ? 'لا توجد زيارات سابقة مسجلة.' : 'No historical visits found.'}
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                  {pastAppointments.map((apt) => {
                    const statusText = {
                      Completed: t.portal.statusCompleted, Cancelled: t.portal.statusCancelled,
                      Confirmed: t.portal.statusConfirmed, Pending: t.portal.statusPending,
                    }[apt.status];

                    return (
                      <div key={apt.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              'badge-' + apt.status.toLowerCase()
                            }`}>
                              {statusText}
                            </span>
                            <span className="font-bold text-slate-900">{apt.serviceName}</span>
                          </div>
                          <p className="text-slate-500 mt-1">
                            {language === 'ar' ? 'الطبيب:' : 'Doctor:'} {apt.dentistName} • {language === 'ar' ? 'الرقم المرجعي:' : 'Ref:'} {apt.bookingReference}
                          </p>
                          {apt.cancellationReason && (
                            <p className="text-rose-600 mt-0.5">
                              {language === 'ar' ? 'سبب الإلغاء:' : 'Cancellation Reason:'} {apt.cancellationReason}
                            </p>
                          )}
                        </div>

                        <div className="text-left sm:text-right rtl:sm:text-left">
                          <p className="font-bold text-slate-800" dir="ltr">{apt.appointmentDate} @ {apt.timeSlot}</p>
                          <p className="text-slate-400">{formatPrice(apt.price, currency, language)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Dental Records & Odontogram */}
        {activeTab === 'records' && (
          <DentalRecords records={patientRecords} />
        )}

        {/* Tab 3: Prescriptions */}
        {activeTab === 'prescriptions' && (
          <Prescriptions records={patientRecords} />
        )}

        {/* Tab 4: Billing & Invoices */}
        {activeTab === 'billing' && (
          <PatientInvoices invoices={myInvoices} />
        )}

      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && upcomingAppointments.some(a => a.id === rescheduleTarget.id) && (
        <RescheduleModal
          appointment={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onSuccess={() => {
            refreshAppointments();
            loadPatientData();
          }}
        />
      )}

      {/* Cancel Modal */}
      {cancelTarget && upcomingAppointments.some(a => a.id === cancelTarget.id) && (
        <CancelModal
          appointment={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onSuccess={() => {
            refreshAppointments();
            loadPatientData();
          }}
        />
      )}
    </section>
  );
};
