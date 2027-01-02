import { create } from 'zustand';
import { 
  Service, 
  Dentist,
  RosterEntry,
  Appointment, 
  Invoice, 
  ClinicStats, 
  Patient,
  AppointmentStatus 
} from '../types';
import { api, Booking } from '../services/api';

import { Language, Currency } from '../i18n/translations';

export type ViewType = 'landing' | 'booking' | 'portal' | 'admin';

function mergeRoster(state: ClinicStoreState, updated: Dentist[]) {
  const dentists = updated.map(doctor => {
    const current = state.dentists.find(d => d.id === doctor.id);
    return current ? { ...doctor, avatarUrl: current.avatarUrl } : doctor;
  });
  return { dentists, selectedDentist: dentists.find(d => d.id === state.selectedDentist?.id) ?? null };
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface ClinicStoreState {
  // Language & Currency i18n
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;

  // Navigation & View
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;

  // Admin Authentication
  isAdminAuthenticated: boolean;
  adminEmail: string;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  isAccountSettingsModalOpen: boolean;
  setIsAccountSettingsModalOpen: (open: boolean) => void;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  adminLogout: () => void;
  updateAdminCredentials: (payload: { currentPassword?: string; newEmail?: string; newPassword?: string }) => Promise<void>;

  // Booking Wizard State
  bookingStep: number;
  setBookingStep: (step: number) => void;
  selectedService: Service | null;
  setSelectedService: (service: Service | null) => void;
  selectedDentist: Dentist | null;
  setSelectedDentist: (dentist: Dentist | null) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedTimeSlot: string;
  setSelectedTimeSlot: (slot: string) => void;
  lastConfirmedBooking: Booking | null;
  setLastConfirmedBooking: (data: Booking | null) => void;
  clearSession: () => void;
  loadAdminData: () => Promise<void>;

  // Patient Portal Active Patient
  activePatientId: string;
  setActivePatientId: (id: string) => void;

  // Data Collections
  services: Service[];
  dentists: Dentist[];
  appointments: Appointment[];
  invoices: Invoice[];
  stats: ClinicStats | null;
  isLoading: boolean;
  error: string | null;

  // Toast Notifications
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Actions
  fetchInitialData: () => Promise<void>;
  refreshServices: (includeInactive?: boolean) => Promise<void>;
  createService: (serviceData: Partial<Service>) => Promise<Service>;
  updateService: (id: string, updates: Partial<Service>) => Promise<Service>;
  deleteService: (id: string) => Promise<void>;
  refreshAppointments: () => Promise<void>;
  refreshInvoices: () => Promise<void>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus, cancellationReason?: string) => Promise<void>;
  rescheduleAppointment: (id: string, newDate: string, newTimeSlot: string, dentistId?: string) => Promise<void>;
  recordInvoicePayment: (invoiceId: string, amount: number, paymentMethod: string) => Promise<void>;
  saveRoster: (changes: RosterEntry[]) => Promise<void>;
  refreshRoster: () => Promise<void>;
  updateDentistPhoto: (dentistId: string, newPhotoUrl: string) => void;
  startBookingForService: (service: Service) => void;
  startBookingForDentist: (dentist: Dentist) => void;
  resetBooking: () => void;
}

export const useClinicStore = create<ClinicStoreState>((set, get) => ({
  // i18n
  language: 'ar', // Default to Arabic
  setLanguage: (lang) => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
    set({ language: lang });
  },

  // Currency
  currency: 'EGP', // Default to Egyptian Pound
  setCurrency: (currency) => set({ currency }),

  refreshRoster: async () => {
    const previous = get().dentists;
    if (!previous.length) return;
    try {
      const updated = await api.getDentists();
      if (get().dentists !== previous) return;
      set(state => mergeRoster(state, updated));
    } catch (err) {
      console.error('Could not refresh doctor hours', err);
    }
  },

  saveRoster: async (changes) => {
    const dentists = await api.saveRoster(changes);
    set(state => ({
      ...mergeRoster(state, dentists),
      selectedDate: '',
      selectedTimeSlot: '',
    }));
  },

  updateDentistPhoto: (dentistId, newPhotoUrl) => {
    set((state) => ({
      dentists: state.dentists.map((d) =>
        d.id === dentistId ? { ...d, avatarUrl: newPhotoUrl } : d
      ),
      selectedDentist: state.selectedDentist?.id === dentistId
        ? { ...state.selectedDentist, avatarUrl: newPhotoUrl }
        : state.selectedDentist,
    }));
    get().addToast({
      type: 'success',
      title: get().language === 'ar' ? 'تم تحديث الصورة' : 'Photo Updated',
      message: get().language === 'ar' ? 'تم تحديث الصورة مؤقتًا في هذه الصفحة.' : 'Photo updated for this page only.',
    });
  },

  // Admin Auth State
  isAdminAuthenticated: false,
  adminEmail: '',
  isLoginModalOpen: false,
  setIsLoginModalOpen: (open) => set({ isLoginModalOpen: open }),
  isAccountSettingsModalOpen: false,
  setIsAccountSettingsModalOpen: (open) => set({ isAccountSettingsModalOpen: open }),

  activeView: 'landing',
  setActiveView: (view) => {
    if (view === 'admin' && !get().isAdminAuthenticated) {
      set({ isLoginModalOpen: true });
      return;
    }
    set({ activeView: view });
  },

  adminLogin: async (email, password) => {
    try {
      const res = await api.adminLogin(email, password);
      sessionStorage.setItem('adminToken', res.token);
      try {
        await get().loadAdminData();
      } catch (err) {
        get().clearSession();
        throw err;
      }
      set({
        isLoginModalOpen: false,
        activeView: 'admin',
      });
      get().addToast({
        type: 'success',
        title: get().language === 'ar' ? 'مرحباً د. تامر / الإدارة' : 'Welcome Dr. Tamer / Admin',
        message: get().language === 'ar' ? 'تم تسجيل الدخول للوحة الإدارة بنجاح' : 'Authenticated successfully',
      });
      return true;
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: get().language === 'ar' ? 'خطأ في تسجيل الدخول' : 'Login Failed',
        message: err.message || (get().language === 'ar' ? 'تأكد من صحة البريد وكلمة المرور' : 'Check email and password'),
      });
      throw err;
    }
  },

  clearSession: () => {
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('bookingToken');
    sessionStorage.removeItem('patientId');
    get().resetBooking();
    set({
      isAdminAuthenticated: false, adminEmail: '', isAccountSettingsModalOpen: false,
      activeView: 'landing', appointments: [], invoices: [], stats: null, activePatientId: '',
      services: get().services.filter(s => s.isActive),
    });
  },

  adminLogout: () => {
    void api.logout().catch(console.error);
    get().clearSession();
    get().addToast({
      type: 'info',
      title: get().language === 'ar' ? 'تم تسجيل الخروج' : 'Logged Out',
      message: get().language === 'ar' ? 'تم قفل لوحة الإدارة بأمان' : 'Admin session ended safely',
    });
  },

  updateAdminCredentials: async (payload) => {
    try {
      const res = await api.updateAdminCredentials(payload);
      if (res.email) {
        set({ adminEmail: res.email });
      }
      get().addToast({
        type: 'success',
        title: get().language === 'ar' ? 'تم التحديث بنجاح' : 'Updated Successfully',
        message: get().language === 'ar' ? 'تم حفظ بيانات الدخول الجديدة' : 'Credentials updated',
      });
      set({ isAccountSettingsModalOpen: false });
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: get().language === 'ar' ? 'فشل التحديث' : 'Update Failed',
        message: err.message || 'Could not update credentials',
      });
      throw err;
    }
  },

  bookingStep: 1,
  setBookingStep: (step) => set({ bookingStep: step }),
  selectedService: null,
  setSelectedService: (service) => set({ selectedService: service, selectedTimeSlot: '' }),
  selectedDentist: null,
  setSelectedDentist: (dentist) => set({ selectedDentist: dentist, selectedTimeSlot: '' }),
  selectedDate: '',
  setSelectedDate: (date) => set({ selectedDate: date }),
  selectedTimeSlot: '',
  setSelectedTimeSlot: (slot) => set({ selectedTimeSlot: slot }),
  lastConfirmedBooking: null,
  setLastConfirmedBooking: (data) => set({ lastConfirmedBooking: data, activePatientId: data?.patient.id ?? '' }),

  activePatientId: sessionStorage.getItem('patientId') || '',
  setActivePatientId: (id) => set({ activePatientId: id }),

  services: [],
  dentists: [],
  appointments: [],
  invoices: [],
  stats: null,
  isLoading: false,
  error: null,

  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { ...toast, id };
    set((state) => ({ toasts: [...state.toasts, newToast] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4500);
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  loadAdminData: async () => {
    const token = sessionStorage.getItem('adminToken');
    const [account, services, appointments, invoices, stats] = await Promise.all([
      api.getAdminCredentials(), api.getServices(true), api.getAppointments(), api.getInvoices(), api.getStats(),
    ]);
    if (token && sessionStorage.getItem('adminToken') === token) {
      set({ isAdminAuthenticated: true, adminEmail: account.email, services, appointments, invoices: invoices.data, stats });
    }
  },

  fetchInitialData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [services, dentists] = await Promise.all([api.getServices(), api.getDentists()]);
      set({ services, dentists });
      if (sessionStorage.getItem('adminToken')) {
        await get().loadAdminData().catch(() => get().clearSession());
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to load clinic data' });
    } finally {
      set({ isLoading: false });
    }
  },

  refreshServices: async (includeInactive = true) => {
    try {
      const services = await api.getServices(includeInactive);
      set({ services });
    } catch (err: any) {
      console.error('Failed to refresh services:', err);
    }
  },

  createService: async (serviceData) => {
    try {
      const created = await api.createService(serviceData);
      set((state) => ({
        services: [...state.services, created],
      }));
      get().addToast({
        type: 'success',
        title: get().language === 'ar' ? 'تمت إضافة الخدمة بنجاح' : 'Service Added',
        message: get().language === 'ar' ? `تم إضافة "${created.nameAr || created.name}"` : `Created "${created.name}"`,
      });
      return created;
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: get().language === 'ar' ? 'فشلت إضافة الخدمة' : 'Failed to Add Service',
        message: err.message || 'Error creating service',
      });
      throw err;
    }
  },

  updateService: async (id, updates) => {
    try {
      const updated = await api.updateService(id, updates);
      set((state) => ({
        services: state.services.map((s) => (s.id === id ? updated : s)),
      }));
      get().addToast({
        type: 'success',
        title: get().language === 'ar' ? 'تم تحديث الخدمة' : 'Service Updated',
        message: get().language === 'ar' ? `تم تحديث بيانات "${updated.nameAr || updated.name}"` : `Updated "${updated.name}"`,
      });
      return updated;
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: get().language === 'ar' ? 'فشل التحديث' : 'Update Failed',
        message: err.message || 'Error updating service',
      });
      throw err;
    }
  },

  deleteService: async (id) => {
    try {
      await api.deleteService(id);
      set((state) => ({
        services: state.services.filter((s) => s.id !== id),
      }));
      get().addToast({
        type: 'info',
        title: get().language === 'ar' ? 'تم حذف الخدمة' : 'Service Deleted',
        message: get().language === 'ar' ? 'تم حذف الخدمة بنجاح من العيادة' : 'Service was deleted from clinic',
      });
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: get().language === 'ar' ? 'فشل الحذف' : 'Delete Failed',
        message: err.message || 'Error deleting service',
      });
      throw err;
    }
  },

  refreshAppointments: async () => {
    if (!get().isAdminAuthenticated) return;
    try {
      const appointments = await api.getAppointments();
      const stats = await api.getStats();
      if (get().isAdminAuthenticated) set({ appointments, stats });
    } catch (err) {
      console.error('Failed to refresh appointments:', err);
    }
  },

  refreshInvoices: async () => {
    if (!get().isAdminAuthenticated) return;
    try {
      const invoicesRes = await api.getInvoices();
      const stats = await api.getStats();
      if (get().isAdminAuthenticated) set({ invoices: invoicesRes.data, stats });
    } catch (err) {
      console.error('Failed to refresh invoices:', err);
    }
  },

  updateAppointmentStatus: async (id, status, cancellationReason) => {
    try {
      const updated = await api.updateAppointmentStatus(id, status, cancellationReason);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? updated : a)),
      }));
      get().addToast({
        type: 'success',
        title: 'Status Updated',
        message: `Appointment ${updated.bookingReference} is now ${status}`,
      });
      // Refresh stats
      if (get().isAdminAuthenticated) set({ stats: await api.getStats() });
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update appointment status',
      });
      throw err;
    }
  },

  rescheduleAppointment: async (id, newDate, newTimeSlot, dentistId) => {
    try {
      const updated = await api.rescheduleAppointment(id, newDate, newTimeSlot, dentistId);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? updated : a)),
      }));
      get().addToast({
        type: 'success',
        title: 'Appointment Rescheduled',
        message: `Appointment ${updated.bookingReference} moved to ${newDate} at ${newTimeSlot}`,
      });
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: 'Reschedule Failed',
        message: err.message || 'Failed to reschedule appointment',
      });
      throw err;
    }
  },

  recordInvoicePayment: async (invoiceId, amount, paymentMethod) => {
    try {
      const updated = await api.recordPayment(invoiceId, amount, paymentMethod);
      set((state) => ({
        invoices: state.invoices.map((inv) => (inv.id === invoiceId ? updated : inv)),
      }));
      get().addToast({
        type: 'success',
        title: 'Payment Recorded',
        message: `Successfully applied payment of EGP ${amount}. Status is now ${updated.paymentStatus}`,
      });
      if (get().isAdminAuthenticated) set({ stats: await api.getStats() });
    } catch (err: any) {
      get().addToast({
        type: 'error',
        title: 'Payment Failed',
        message: err.message || 'Failed to record payment',
      });
      throw err;
    }
  },

  startBookingForService: (service) => {
    get().resetBooking();
    set({
      selectedService: service,
      bookingStep: 2, // Proceed straight to doctor selection
      activeView: 'booking',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  startBookingForDentist: (dentist) => {
    get().resetBooking();
    set({
      selectedDentist: dentist,
      bookingStep: 1, // Start at service selection with doctor pre-locked or Step 3 if service is set
      activeView: 'booking',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  resetBooking: () => {
    set({
      bookingStep: 1,
      selectedService: null,
      selectedDentist: null,
      selectedDate: '',
      selectedTimeSlot: '',
      lastConfirmedBooking: null,
    });
  },
}));
