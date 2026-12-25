import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { Patient } from '../../types';
import { useClinicStore } from '../../store/useClinicStore';
import { AppointmentCalendar } from './AppointmentCalendar';
import { PatientCRM } from './PatientCRM';
import { BillingModule } from './BillingModule';
import { StaffScheduleManager } from './StaffScheduleManager';
import { ServicesManagement } from './ServicesManagement';
import { AccountSettingsModal } from './AccountSettingsModal';
import { translations, formatPrice } from '../../i18n/translations';
import { 
  ShieldCheck, 
  Calendar, 
  Users, 
  CreditCard, 
  Clock, 
  TrendingUp, 
  AlertCircle, 
  ArrowLeft,
  ArrowRight,
  Activity,
  CheckCircle2,
  SlidersHorizontal,
  Lock,
  LogOut,
  KeyRound 
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    appointments, 
    dentists, 
    services, 
    invoices, 
    stats, 
    setActiveView,
    language,
    currency,
    isAdminAuthenticated,
    adminEmail,
    adminLogout,
    setIsLoginModalOpen,
    isAccountSettingsModalOpen,
    setIsAccountSettingsModalOpen,
  } = useClinicStore();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'calendar' | 'crm' | 'billing' | 'staff' | 'services'>('calendar');

  const [patients, setPatients] = useState<Patient[]>([]);
  useEffect(() => {
    if (isAdminAuthenticated && activeTab === 'billing') {
      api.getPatients().then(setPatients).catch(console.error);
    }
  }, [isAdminAuthenticated, activeTab]);
  const todaysDate = new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Cairo' });
  const todaysAppointments = appointments.filter((a) => a.appointmentDate === todaysDate);
  const pendingAppointments = appointments.filter((a) => a.status === 'Pending');

  if (!isAdminAuthenticated) {
    return (
      <section className="py-24 bg-slate-100/70 min-h-[calc(100vh-140px)] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-md w-full text-center border border-slate-200 shadow-2xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 to-dental-800 text-cyanAccent-400 flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-8 h-8" />
          </div>
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 mb-2">
              {language === 'ar' ? 'منطقة محمية بكلمة مرور' : 'Password-Protected Console'}
            </span>
            <h2 className="text-2xl font-black text-slate-900">
              {language === 'ar' ? 'لوحة تحكم الطبيب والسكرتير' : 'Doctor & Staff Console'}
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {language === 'ar'
                ? 'لوحة التحكم مقفلة ومخصصة للكادر الطبي والإدارة المصرح لهم فقط. يرجى تسجيل الدخول للمتابعة.'
                : 'This area is restricted to authorized medical staff and clinic administration. Please login to continue.'}
            </p>
          </div>
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-dental-700 to-cyanAccent-600 hover:from-slate-800 hover:to-cyanAccent-700 text-white font-bold text-xs sm:text-sm shadow-md transition"
          >
            {language === 'ar' ? 'تسجيل الدخول إلى لوحة التحكم' : 'Login to Staff Console'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 bg-slate-100/70 min-h-[calc(100vh-140px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header */}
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
                    <span>Clinic Public Website</span>
                  </>
                )}
              </button>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-bold uppercase tracking-wider text-cyanAccent-600">
                {language === 'ar' ? 'لوحة تحكم الطاقم الطبي والاستقبال' : 'Staff Administration'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 flex items-center">
              <span>{t.admin.title}</span>
            </h1>
          </div>

          {/* Right Action Controls: User Profile + Credentials + Logout */}
          <div className="flex flex-wrap items-center gap-2.5 rtl:space-x-reverse">
            {/* Authenticated Doctor Badge */}
            <div className="bg-white px-3.5 py-1.5 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-2.5 rtl:space-x-reverse">
              <div className="w-7 h-7 rounded-xl bg-dental-100 text-dental-700 flex items-center justify-center font-bold text-xs">
                {language === 'ar' ? 'د.ت' : 'DT'}
              </div>
              <div className="text-start">
                <p className="text-xs font-bold text-slate-800 leading-tight">
                  {language === 'ar' ? 'د. تامر الليثي / السكرتير' : 'Dr. Tamer / Staff'}
                </p>
                <p className="text-[10px] text-slate-500 font-mono leading-tight">
                  {adminEmail}
                </p>
              </div>
            </div>

            {/* Change Credentials Button */}
            <button
              onClick={() => setIsAccountSettingsModalOpen(true)}
              className="px-3 py-1.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-xs transition flex items-center space-x-1.5 rtl:space-x-reverse"
              title={language === 'ar' ? 'تعديل البريد وكلمة المرور في أي وقت' : 'Change Email or Password'}
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === 'ar' ? 'تعديل البيانات' : 'Change Pass'}</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={adminLogout}
              className="px-3 py-1.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold shadow-xs transition flex items-center space-x-1.5 rtl:space-x-reverse"
              title={language === 'ar' ? 'تسجيل الخروج من اللوحة' : 'Logout'}
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>{language === 'ar' ? 'خروج' : 'Logout'}</span>
            </button>
          </div>
        </div>

        {/* Global Clinic Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.admin.totalBookings}</span>
              <Calendar className="w-4 h-4 text-dental-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {appointments.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pendingAppointments.length} {language === 'ar' ? 'موعد قيد المراجعة' : 'awaiting triage review'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.admin.todayVisits}</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {todaysAppointments.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {language === 'ar' ? 'كشوفات مجدولة بالعيادة' : 'Scheduled operatory appointments'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.admin.totalRevenue}</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-2">
              {formatPrice(stats?.totalRevenue || 0, currency, language)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {language === 'ar' ? 'متحصلات الكشف والعمليات' : 'Collected dental copays & payments'}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.admin.doctorsCount}</span>
              <Users className="w-4 h-4 text-dental-600" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {dentists.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {language === 'ar' ? 'أطباء واستشاريون معتمدون' : 'Active board-certified dentists'}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 rtl:space-x-reverse border-b border-slate-200 pb-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'calendar'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Calendar className="w-4 h-4 text-cyanAccent-400" />
            <span>{t.admin.calendarTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('crm')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'crm'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Users className="w-4 h-4 text-cyanAccent-400" />
            <span>{t.admin.crmTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('billing')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'billing'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <CreditCard className="w-4 h-4 text-cyanAccent-400" />
            <span>{t.admin.billingTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('staff')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'staff'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <Clock className="w-4 h-4 text-cyanAccent-400" />
            <span>{t.admin.staffTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center space-x-2 rtl:space-x-reverse px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'services'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-cyanAccent-400" />
            <span>{t.admin.servicesTab}</span>
          </button>
        </div>

        {/* Tab Views */}
        {activeTab === 'calendar' && (
          <AppointmentCalendar appointments={appointments} dentists={dentists} />
        )}

        {activeTab === 'crm' && (
          <PatientCRM />
        )}

        {activeTab === 'billing' && (
          <BillingModule 
            invoices={invoices} 
            patients={patients} 
            services={services} 
          />
        )}

        {activeTab === 'staff' && (
          <StaffScheduleManager dentists={dentists} />
        )}

        {activeTab === 'services' && (
          <ServicesManagement />
        )}

        {/* Credentials and Security Modal */}
        {isAccountSettingsModalOpen && <AccountSettingsModal />}

      </div>
    </section>
  );
};
