import React, { useEffect } from 'react';
import { useClinicStore } from './store/useClinicStore';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { LandingPage } from './components/landing/LandingPage';
import { BookingWizard } from './components/booking/BookingWizard';


import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { Loader2, Sparkles } from 'lucide-react';

const AdminDashboard = React.lazy(() => import('./components/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const PatientPortal = React.lazy(() => import('./components/portal/PatientPortal').then(m => ({ default: m.PatientPortal })));

export const App: React.FC = () => {
  const { activeView, fetchInitialData, refreshRoster, isLoading, error, clearSession, isLoginModalOpen, language } = useClinicStore();

  useEffect(() => {
    localStorage.removeItem('apex_admin_token');
    localStorage.removeItem('apex_admin_email');
    window.addEventListener('session-expired', clearSession);
    void fetchInitialData();
    return () => window.removeEventListener('session-expired', clearSession);
  }, [fetchInitialData, clearSession]);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) void refreshRoster(); };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [refreshRoster]);

  if (error) {
    return (
      <main className="min-h-screen grid place-content-center text-center gap-4">
        <p>{language === 'ar' ? 'تعذر الاتصال بخادم العيادة.' : 'Could not connect to the clinic server.'}</p>
        <button className="text-dental-700 font-bold" onClick={fetchInitialData}>
          {language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
        </button>
      </main>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-dental-600 to-cyanAccent-500 flex items-center justify-center text-white shadow-xl shadow-dental-500/20 animate-pulse">
          <Sparkles className="w-8 h-8" />
        </div>
        <div className="flex items-center space-x-2 text-slate-700 text-sm font-bold">
          <Loader2 className="w-5 h-5 animate-spin text-dental-600" />
          <span>Connecting to New Smile Dental Medical Engine...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-dental-500 selection:text-white">
      {/* Toast Notification Stream */}
      <ToastContainer />

      {/* Admin Login Modal Gate */}
      {isLoginModalOpen && <AdminLoginModal />}

      {/* Global Navigation Header */}
      <Navbar />

      {/* Main View Switcher */}
      <div className="flex-1">
        {activeView === 'landing' && <LandingPage />}
        {activeView === 'booking' && <BookingWizard />}
        <React.Suspense fallback={<Loader2 className="mx-auto my-12 animate-spin" />}>
          {activeView === 'portal' && <PatientPortal />}
          {activeView === 'admin' && <AdminDashboard />}
        </React.Suspense>
      </div>

      {/* Clinic Footer */}
      <Footer />
    </div>
  );
};

export default App;
