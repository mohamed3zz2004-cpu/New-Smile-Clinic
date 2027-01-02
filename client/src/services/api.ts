import { 
  Service, 
  Dentist,
  RosterEntry,
  Appointment, 
  Patient, 
  Invoice, 
  AvailableSlot, 
  ClinicStats, 
  DentalRecord,
  AppointmentStatus 
} from '../types';

const API_BASE = '/api';

export type Booking = {
  patient: Patient;
  appointment: Appointment;
  invoice: Invoice;
  emailStatus: 'sent' | 'simulated' | 'failed';
};

async function request(url: string, options: RequestInit = {}) {
  const admin = sessionStorage.getItem('adminToken');
  const token = admin || sessionStorage.getItem('bookingToken');
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401 && token && !url.endsWith('/auth/login')) {
    const key = admin ? 'adminToken' : 'bookingToken';
    if (sessionStorage.getItem(key) === token) {
      sessionStorage.removeItem(key);
      window.dispatchEvent(new Event('session-expired'));
    }
  }
  return response;
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok) {
    throw new ApiError(res.status, json.message || `API request failed with status ${res.status}`);
  }
  return json;
}

export const api = {
  // Services
  async getServices(includeInactive = false): Promise<Service[]> {
    const res = await request(`${API_BASE}/services${includeInactive ? '?includeInactive=true' : ''}`);
    const data = await handleResponse<{ data: Service[] }>(res);
    return data.data;
  },

  async getServiceById(id: string): Promise<Service> {
    const res = await request(`${API_BASE}/services/${id}`);
    const data = await handleResponse<{ data: Service }>(res);
    return data.data;
  },

  async createService(serviceData: Partial<Service>): Promise<Service> {
    const res = await request(`${API_BASE}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serviceData),
    });
    const data = await handleResponse<{ data: Service }>(res);
    return data.data;
  },

  async updateService(id: string, updates: Partial<Service>): Promise<Service> {
    const res = await request(`${API_BASE}/services/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const data = await handleResponse<{ data: Service }>(res);
    return data.data;
  },

  async deleteService(id: string): Promise<boolean> {
    const res = await request(`${API_BASE}/services/${id}`, {
      method: 'DELETE',
    });
    await handleResponse<{ success: boolean }>(res);
    return true;
  },

  // Dentists
  async getDentists(): Promise<Dentist[]> {
    const res = await request(`${API_BASE}/dentists`);
    const data = await handleResponse<{ data: Dentist[] }>(res);
    return data.data;
  },

  async saveRoster(dentists: RosterEntry[]): Promise<Dentist[]> {
    const res = await request(`${API_BASE}/dentists/roster`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dentists }),
    });
    return (await handleResponse<{ data: Dentist[] }>(res)).data;
  },

  async getDentistSlots(dentistId: string, date: string): Promise<AvailableSlot[]> {
    const res = await request(`${API_BASE}/dentists/${dentistId}/slots?date=${date}`);
    const data = await handleResponse<{ data: AvailableSlot[] }>(res);
    return data.data;
  },

  // Appointments
  async getAppointments(filters?: {
    patientId?: string;
    dentistId?: string;
    date?: string;
    status?: string;
  }): Promise<Appointment[]> {
    const params = new URLSearchParams();
    if (filters?.patientId) params.append('patientId', filters.patientId);
    if (filters?.dentistId) params.append('dentistId', filters.dentistId);
    if (filters?.date) params.append('date', filters.date);
    if (filters?.status) params.append('status', filters.status);

    const res = await request(`${API_BASE}/appointments?${params.toString()}`);
    const data = await handleResponse<{ data: Appointment[] }>(res);
    return data.data;
  },

  async getAvailableSlots(dentistId: string, date: string, duration = 30): Promise<AvailableSlot[]> {
    const res = await request(`${API_BASE}/appointments/available-slots?dentistId=${dentistId}&date=${date}&duration=${duration}`);
    const data = await handleResponse<{ data: AvailableSlot[] }>(res);
    return data.data;
  },

  async createAppointment(payload: {
    dentistId: string;
    serviceId: string;
    appointmentDate: string;
    timeSlot: string;
    isEmergency?: boolean;
    notes?: string;
    patient: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      dateOfBirth: string;
      gender: 'Female' | 'Male' | 'Other';
      insuranceProvider?: string;
      insurancePolicyNo?: string;
      allergies?: string[];
    };
  }): Promise<Booking> {
    const res = await request(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const { data } = await handleResponse<{ data: Booking & { bookingToken: string } }>(res);
    const { bookingToken, ...booking } = data;
    sessionStorage.setItem('bookingToken', bookingToken);
    sessionStorage.setItem('patientId', booking.patient.id);
    return booking;
  },

  async updateAppointmentStatus(id: string, status: AppointmentStatus, cancellationReason?: string): Promise<Appointment> {
    const res = await request(`${API_BASE}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, cancellationReason }),
    });
    const data = await handleResponse<{ data: Appointment }>(res);
    return data.data;
  },

  async rescheduleAppointment(id: string, newDate: string, newTimeSlot: string, dentistId?: string): Promise<Appointment> {
    const res = await request(`${API_BASE}/appointments/${id}/reschedule`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newDate, newTimeSlot, dentistId }),
    });
    const data = await handleResponse<{ data: Appointment }>(res);
    return data.data;
  },

  // Patients
  async getPatients(): Promise<Patient[]> {
    const res = await request(`${API_BASE}/patients`);
    const data = await handleResponse<{ data: Patient[] }>(res);
    return data.data;
  },

  async getPatientById(id: string): Promise<Patient & { appointments: Appointment[]; records: DentalRecord[]; invoices: Invoice[] }> {
    const res = await request(`${API_BASE}/patients/${id}`);
    const data = await handleResponse<{ data: Patient & { appointments: Appointment[]; records: DentalRecord[]; invoices: Invoice[] } }>(res);
    return data.data;
  },

  async getPatientRecords(patientId: string): Promise<DentalRecord[]> {
    const res = await request(`${API_BASE}/patients/${patientId}/records`);
    const data = await handleResponse<{ data: DentalRecord[] }>(res);
    return data.data;
  },

  // Invoices & Billing
  async getInvoices(patientId?: string): Promise<{ data: Invoice[]; summary: { totalBilled: number; totalCollected: number; totalOutstanding: number } }> {
    const url = patientId ? `${API_BASE}/invoices?patientId=${patientId}` : `${API_BASE}/invoices`;
    const res = await request(url);
    const data = await handleResponse<{ data: Invoice[]; summary: { totalBilled: number; totalCollected: number; totalOutstanding: number } }>(res);
    return data;
  },

  async createInvoice(payload: {
    patientId: string;
    appointmentId?: string;
    items: { description: string; quantity: number; unitPrice: number; total: number }[];
    taxAmount?: number;
    discountAmount?: number;
    insuranceCoverage?: number;
    dueDate: string;
  }): Promise<Invoice> {
    const res = await request(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await handleResponse<{ data: Invoice }>(res);
    return data.data;
  },

  async recordPayment(invoiceId: string, paidAmount: number, paymentMethod: string): Promise<Invoice> {
    const res = await request(`${API_BASE}/invoices/${invoiceId}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paidAmount, paymentMethod }),
    });
    const data = await handleResponse<{ data: Invoice }>(res);
    return data.data;
  },

  // Stats
  async getStats(): Promise<ClinicStats> {
    const res = await request(`${API_BASE}/stats`);
    const data = await handleResponse<{ data: ClinicStats }>(res);
    return data.data;
  },

  // Auth (Dr. Tamer & Secretary)
  async adminLogin(email: string, password: string): Promise<{ token: string; user: { email: string; role: string; name: string } }> {
    const res = await request(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse<{ success: boolean; token: string; user: { email: string; role: string; name: string } }>(res);
    return data;
  },

  async logout() {
    await request(API_BASE + '/auth/logout', { method: 'POST' });
  },

  async getAdminCredentials(): Promise<{ email: string }> {
    const res = await request(`${API_BASE}/auth/credentials`);
    const data = await handleResponse<{ success: boolean; email: string }>(res);
    return data;
  },

  async updateAdminCredentials(payload: { currentPassword?: string; newEmail?: string; newPassword?: string }): Promise<{ email: string; message: string }> {
    const res = await request(`${API_BASE}/auth/credentials`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await handleResponse<{ success: boolean; message: string; email: string }>(res);
    return data;
  },

  // Email Notifications Tracking & Resending
  async getSentEmails(): Promise<any[]> {
    const res = await request(`${API_BASE}/notifications/emails`);
    const data = await handleResponse<{ data: any[] }>(res);
    return data.data;
  },

  async resendBookingEmail(appointmentId: string): Promise<{ status: Booking['emailStatus'] }> {
    const res = await request(`${API_BASE}/notifications/resend/${appointmentId}`, {
      method: 'POST',
    });
    const data = await handleResponse<{ data: any }>(res);
    return data.data;
  },
};
