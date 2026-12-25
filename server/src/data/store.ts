import { 
  Dentist, 
  Service, 
  Patient, 
  Appointment, 
  Invoice, 
  DentalRecord, 
  AvailableSlot,
  AppointmentStatus,
  PaymentStatus 
} from '../types/index.js';
import { 
  initialDentists, 
  initialServices, 
  initialPatients, 
  initialAppointments, 
  initialInvoices, 
  initialDentalRecords 
} from './seedData.js';
import { v4 as uuidv4 } from 'uuid';

function minutes(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

function requestError(message: string, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

const cairoClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

class ClinicStore {
  private dentists: Dentist[] = [...initialDentists];
  private services: Service[] = [...initialServices];
  private patients: Patient[] = [...initialPatients];
  private appointments: Appointment[] = [...initialAppointments];
  private invoices: Invoice[] = [...initialInvoices];
  private dentalRecords: DentalRecord[] = [...initialDentalRecords];

  // ===================== SERVICES =====================
  getServices(includeInactive = false): Service[] {
    return includeInactive ? [...this.services] : this.services.filter(s => s.isActive);
  }

  getServiceById(id: string): Service | undefined {
    return this.services.find(s => s.id === id || s.slug === id);
  }

  createService(data: Partial<Service> & { name: string; nameAr: string; price: number; durationMinutes: number }): Service {
    const id = `srv-${Date.now()}`;
    const slug = data.slug || data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const newService: Service = {
      id,
      slug,
      name: data.name,
      nameAr: data.nameAr,
      category: data.category || 'General',
      categoryAr: data.categoryAr || 'عام',
      description: data.description || '',
      descriptionAr: data.descriptionAr || '',
      fullDescription: data.fullDescription || data.description || '',
      fullDescriptionAr: data.fullDescriptionAr || data.descriptionAr || '',
      price: Number(data.price),
      durationMinutes: Number(data.durationMinutes),
      recoveryDays: data.recoveryDays !== undefined ? Number(data.recoveryDays) : 0,
      imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80',
      benefits: data.benefits || [],
      benefitsAr: data.benefitsAr || [],
      suitableFor: data.suitableFor || [],
      suitableForAr: data.suitableForAr || [],
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    };
    this.services.push(newService);
    return newService;
  }

  updateService(id: string, updates: Partial<Service>): Service | undefined {
    const idx = this.services.findIndex(s => s.id === id || s.slug === id);
    if (idx === -1) return undefined;
    this.services[idx] = {
      ...this.services[idx],
      ...updates,
      id: this.services[idx].id, // keep original id
      price: updates.price !== undefined ? Number(updates.price) : this.services[idx].price,
      durationMinutes: updates.durationMinutes !== undefined ? Number(updates.durationMinutes) : this.services[idx].durationMinutes,
    };
    return this.services[idx];
  }

  deleteService(id: string): boolean {
    const idx = this.services.findIndex(s => s.id === id || s.slug === id);
    if (idx === -1) return false;
    this.services.splice(idx, 1);
    return true;
  }

  // ===================== DENTISTS =====================
  getDentists(): Dentist[] {
    return this.dentists.filter(d => d.isActive);
  }

  getDentistById(id: string): Dentist | undefined {
    return this.dentists.find(d => d.id === id);
  }

  // ===================== APPOINTMENTS & SLOTS =====================
  getAppointments(filters?: {
    patientId?: string;
    dentistId?: string;
    date?: string;
    status?: string;
  }): Appointment[] {
    let list = [...this.appointments];
    if (filters) {
      if (filters.patientId) list = list.filter(a => a.patientId === filters.patientId);
      if (filters.dentistId) list = list.filter(a => a.dentistId === filters.dentistId);
      if (filters.date) list = list.filter(a => a.appointmentDate === filters.date);
      if (filters.status) list = list.filter(a => a.status.toLowerCase() === filters.status?.toLowerCase());
    }
    // Sort by date and time descending by default
    return list.sort((a, b) => (b.appointmentDate + b.timeSlot).localeCompare(a.appointmentDate + a.timeSlot));
  }

  getAppointmentById(id: string): Appointment | undefined {
    return this.appointments.find(a => a.id === id || a.bookingReference === id);
  }

  // Check available slots for a given dentist and date
  getAvailableSlots(dentistId: string, dateStr: string, duration = 30, excludeId?: string): AvailableSlot[] {
    const dentist = this.getDentistById(dentistId);
    if (!dentist?.isActive) return [];

    // Parse date to check day of week
    const date = new Date(dateStr + 'T00:00:00');
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[date.getDay()];

    let scheduleSlots: { time: string; period: 'Morning' | 'Afternoon' | 'Evening' }[] = [];
    let isWorkingDay = false;

    if (dentistId === 'doc-1') {
      // Dr. Tamer El Leithy:
      // Daily 4:00 PM to 10:00 PM (16:00 to 22:00)
      // EXCEPT Monday & Thursday: 2:00 PM to 7:00 PM (14:00 to 19:00)
      // Friday: OFF
      if (dayName === 'Friday') {
        isWorkingDay = false;
      } else if (dayName === 'Monday' || dayName === 'Thursday') {
        isWorkingDay = true;
        scheduleSlots = [
          { time: '14:00', period: 'Afternoon' },
          { time: '14:45', period: 'Afternoon' },
          { time: '15:30', period: 'Afternoon' },
          { time: '16:15', period: 'Afternoon' },
          { time: '17:00', period: 'Afternoon' },
          { time: '17:45', period: 'Evening' },
          { time: '18:30', period: 'Evening' },
        ];
      } else {
        // Saturday, Sunday, Tuesday, Wednesday
        isWorkingDay = true;
        scheduleSlots = [
          { time: '16:00', period: 'Afternoon' },
          { time: '16:45', period: 'Afternoon' },
          { time: '17:30', period: 'Evening' },
          { time: '18:15', period: 'Evening' },
          { time: '19:00', period: 'Evening' },
          { time: '19:45', period: 'Evening' },
          { time: '20:30', period: 'Evening' },
          { time: '21:15', period: 'Evening' },
        ];
      }
    } else if (dentistId === 'doc-2') {
      // Dr. Eslam Ashraf:
      // 3 days only: Saturday, Sunday, Tuesday
      // 5:00 PM to 10:00 PM (17:00 to 22:00)
      if (['Saturday', 'Sunday', 'Tuesday'].includes(dayName)) {
        isWorkingDay = true;
        scheduleSlots = [
          { time: '17:00', period: 'Evening' },
          { time: '17:45', period: 'Evening' },
          { time: '18:30', period: 'Evening' },
          { time: '19:15', period: 'Evening' },
          { time: '20:00', period: 'Evening' },
          { time: '20:45', period: 'Evening' },
          { time: '21:30', period: 'Evening' },
        ];
      } else {
        isWorkingDay = false;
      }
    } else if (dentistId === 'doc-3') {
      // Dr. Dina:
      // Working days: Monday, Wednesday, Thursday, Friday (Friday is her primary day!)
      // Friday: 5:00 PM to 9:00 PM (17:00 to 21:00)
      // Mon, Wed, Thu: 2:00 PM to 10:00 PM (14:00 to 22:00)
      if (['Monday', 'Wednesday', 'Thursday', 'Friday'].includes(dayName)) {
        isWorkingDay = true;
        if (dayName === 'Friday') {
          scheduleSlots = [
            { time: '17:00', period: 'Evening' },
            { time: '17:45', period: 'Evening' },
            { time: '18:30', period: 'Evening' },
            { time: '19:15', period: 'Evening' },
            { time: '20:00', period: 'Evening' },
            { time: '20:30', period: 'Evening' },
          ];
        } else {
          scheduleSlots = [
            { time: '14:00', period: 'Afternoon' },
            { time: '14:45', period: 'Afternoon' },
            { time: '15:30', period: 'Afternoon' },
            { time: '16:15', period: 'Afternoon' },
            { time: '17:00', period: 'Afternoon' },
            { time: '17:45', period: 'Evening' },
            { time: '18:30', period: 'Evening' },
            { time: '19:15', period: 'Evening' },
            { time: '20:00', period: 'Evening' },
            { time: '20:45', period: 'Evening' },
            { time: '21:15', period: 'Evening' },
          ];
        }
      } else {
        isWorkingDay = false;
      }
    } else {
      isWorkingDay = dentist.workingDays.includes(dayName);
    }

    if (!isWorkingDay) return [];
    const closingTime = dentistId === 'doc-1' && ['Monday', 'Thursday'].includes(dayName)
      ? '19:00' : dentistId === 'doc-3' && dayName === 'Friday' ? '21:00' : '22:00';
    const now = cairoClock.format(new Date());

    // Find all active bookings for this doctor on this date
    const existingBookings = this.appointments.filter(
      a => a.id !== excludeId && a.dentistId === dentistId &&
           a.appointmentDate === dateStr &&
           (a.status === 'Confirmed' || a.status === 'Pending')
    );

    return scheduleSlots.map(slot => {
      const [hourStr, minStr] = slot.time.split(':');
      const hour = Number(hourStr);
      const start = minutes(slot.time);
      const outsideHours = dateStr + ' ' + slot.time <= now || start + duration > minutes(closingTime);
      const isBooked = existingBookings.some(a =>
        minutes(a.timeSlot) < start + duration && start < minutes(a.timeSlot) + a.durationMinutes
      );

      const period12En = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;
      const formattedTime = `${hour12}:${minStr} ${period12En}`;

      return {
        time: slot.time,
        formattedTime,
        period: slot.period,
        isAvailable: !outsideHours && !isBooked,
        reason: outsideHours ? 'خارج أوقات الحجز (Unavailable)' : isBooked ? 'محجوز بالفعل (Booked)' : undefined,
      };
    });
  }

  private requireSlot(dentistId: string, date: string, time: string, duration: number, excludeId?: string) {
    const slot = this.getAvailableSlots(dentistId, date, duration, excludeId).find(s => s.time === time);
    if (!slot?.isAvailable) throw requestError('الموعد غير متاح / Time slot unavailable', 409);
  }

  // Create new appointment with collision prevention
  createAppointment(data: {
    dentistId: string;
    serviceId: string;
    appointmentDate: string;
    timeSlot: string;
    notes?: string;
    isEmergency?: boolean;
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
  }): { appointment: Appointment; patient: Patient; invoice: Invoice } {
    const dentist = this.getDentistById(data.dentistId);
    if (!dentist?.isActive) throw requestError('Dentist not found', 404);

    const service = this.getServiceById(data.serviceId);
    if (!service?.isActive) throw requestError('Service not found', 404);
    this.requireSlot(dentist.id, data.appointmentDate, data.timeSlot, service.durationMinutes);

    // An unverified email is not proof of identity. Never attach a public
    // booking to an existing chart or expose it in the booking response.
    const patient = this.createPatient({
      firstName: data.patient.firstName,
      lastName: data.patient.lastName,
      email: data.patient.email,
      phone: data.patient.phone,
      dateOfBirth: data.patient.dateOfBirth,
      gender: data.patient.gender,
      allergies: data.patient.allergies || [],
      insuranceProvider: data.patient.insuranceProvider,
      insurancePolicyNo: data.patient.insurancePolicyNo,
    });

    const bookingReference = 'APT-' + data.appointmentDate.slice(0, 4) + '-' + uuidv4().replaceAll('-', '').slice(0, 12);

    const appointment: Appointment = {
      id: `apt-${uuidv4()}`,
      bookingReference,
      patientId: patient.id,
      patientName: `${patient.firstName} ${patient.lastName}`,
      patientEmail: patient.email,
      patientPhone: patient.phone,
      dentistId: dentist.id,
      dentistName: dentist.name,
      serviceId: service.id,
      serviceName: service.name,
      appointmentDate: data.appointmentDate,
      timeSlot: data.timeSlot,
      durationMinutes: service.durationMinutes,
      status: 'Confirmed',
      notes: data.notes,
      isEmergency: !!data.isEmergency,
      price: service.price,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.appointments.unshift(appointment);

    // Automatically create a corresponding Invoice
    const invSuffix = uuidv4().replaceAll('-', '').slice(0, 12);
    const invoice: Invoice = {
      id: `inv-${uuidv4()}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${invSuffix}`,
      patientId: patient.id,
      patientName: `${patient.firstName} ${patient.lastName}`,
      appointmentId: appointment.id,
      items: [
        {
          id: `item-${uuidv4().substring(0, 6)}`,
          description: service.name,
          quantity: 1,
          unitPrice: service.price,
          total: service.price,
        },
      ],
      subtotal: service.price,
      taxAmount: 0,
      discountAmount: 0,
      // Coverage must be verified by staff before applying a discount.
      insuranceCoverage: 0,
      totalAmount: service.price,
      paidAmount: 0,
      paymentStatus: 'Unpaid',
      dueDate: data.appointmentDate,
      issuedDate: cairoClock.format(new Date()).slice(0, 10),
    };

    this.invoices.unshift(invoice);

    return { appointment, patient, invoice };
  }

  updateAppointmentStatus(id: string, status: AppointmentStatus, cancellationReason?: string): Appointment {
    const appointment = this.getAppointmentById(id);
    if (!appointment) throw requestError('Appointment not found', 404);

    if ((status === 'Confirmed' || status === 'Pending') && appointment.status !== 'Confirmed' && appointment.status !== 'Pending') {
      this.requireSlot(appointment.dentistId, appointment.appointmentDate, appointment.timeSlot, appointment.durationMinutes, appointment.id);
    }
    appointment.status = status;
    if (cancellationReason) {
      appointment.cancellationReason = cancellationReason;
    }
    appointment.updatedAt = new Date().toISOString();
    return appointment;
  }

  rescheduleAppointment(id: string, newDate: string, newTimeSlot: string, dentistId?: string): Appointment {
    const appointment = this.getAppointmentById(id);
    if (!appointment) throw requestError('Appointment not found', 404);

    const targetDentistId = dentistId || appointment.dentistId;

    this.requireSlot(targetDentistId, newDate, newTimeSlot, appointment.durationMinutes, appointment.id);

    if (dentistId && dentistId !== appointment.dentistId) {
      const doc = this.getDentistById(dentistId);
      if (doc) {
        appointment.dentistId = doc.id;
        appointment.dentistName = doc.name;
      }
    }

    const invoice = this.invoices.find(i => i.appointmentId === appointment.id);
    if (invoice && invoice.dueDate === appointment.appointmentDate) invoice.dueDate = newDate;
    appointment.appointmentDate = newDate;
    appointment.timeSlot = newTimeSlot;
    appointment.status = 'Confirmed';
    appointment.updatedAt = new Date().toISOString();

    return appointment;
  }

  // ===================== PATIENTS =====================
  getPatients(): Patient[] {
    return this.patients;
  }

  getPatientById(id: string): Patient | undefined {
    return this.patients.find(p => p.id === id);
  }

  createPatient(data: Omit<Patient, 'id' | 'createdAt'>): Patient {
    const patient: Patient = {
      id: `pat-${uuidv4()}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    this.patients.unshift(patient);
    return patient;
  }

  // ===================== DENTAL RECORDS =====================
  getDentalRecords(patientId: string): DentalRecord[] {
    return this.dentalRecords.filter(r => r.patientId === patientId);
  }

  addDentalRecord(record: Omit<DentalRecord, 'id'>): DentalRecord {
    const newRec: DentalRecord = {
      id: `rec-${uuidv4()}`,
      ...record,
    };
    this.dentalRecords.unshift(newRec);
    return newRec;
  }

  // ===================== INVOICES & BILLING =====================
  getInvoices(patientId?: string): Invoice[] {
    if (patientId) {
      return this.invoices.filter(i => i.patientId === patientId);
    }
    return this.invoices;
  }

  getInvoiceById(id: string): Invoice | undefined {
    return this.invoices.find(i => i.id === id || i.invoiceNumber === id);
  }

  createInvoice(data: {
    patientId: string;
    appointmentId?: string;
    items: { description: string; quantity: number; unitPrice: number; total: number }[];
    taxAmount?: number;
    discountAmount?: number;
    insuranceCoverage?: number;
    dueDate: string;
  }): Invoice {
    const patient = this.getPatientById(data.patientId);
    if (!patient) throw requestError('Patient not found', 404);

    if (data.appointmentId && this.getAppointmentById(data.appointmentId)?.patientId !== patient.id) {
      throw requestError('Appointment does not belong to this patient');
    }
    const subtotal = data.items.reduce((acc, item) => acc + item.total, 0);
    const tax = data.taxAmount || 0;
    const discount = data.discountAmount || 0;
    const insurance = data.insuranceCoverage || 0;
    const totalAmount = Math.max(0, subtotal + tax - discount - insurance);

    const invSuffix = uuidv4().replaceAll('-', '').slice(0, 12);
    const invoice: Invoice = {
      id: `inv-${uuidv4()}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${invSuffix}`,
      patientId: patient.id,
      patientName: `${patient.firstName} ${patient.lastName}`,
      appointmentId: data.appointmentId,
      items: data.items.map(item => ({
        id: `item-${uuidv4().substring(0, 6)}`,
        ...item,
      })),
      subtotal,
      taxAmount: tax,
      discountAmount: discount,
      insuranceCoverage: insurance,
      totalAmount,
      paidAmount: 0,
      paymentStatus: 'Unpaid',
      dueDate: data.dueDate,
      issuedDate: cairoClock.format(new Date()).slice(0, 10),
    };

    this.invoices.unshift(invoice);
    return invoice;
  }

  updateInvoicePayment(id: string, paidAmount: number, paymentMethod: string): Invoice {
    const invoice = this.getInvoiceById(id);
    if (!invoice) throw requestError('Invoice not found', 404);

    if (paidAmount > invoice.totalAmount - invoice.paidAmount) throw requestError('Payment exceeds balance');
    const newPaidAmount = (invoice.paidAmount || 0) + paidAmount;
    invoice.paidAmount = Math.min(newPaidAmount, invoice.totalAmount);
    invoice.paymentMethod = paymentMethod;

    if (invoice.paidAmount >= invoice.totalAmount) {
      invoice.paymentStatus = 'Paid';
      invoice.paidDate = cairoClock.format(new Date()).slice(0, 10);
    } else if (invoice.paidAmount > 0) {
      invoice.paymentStatus = 'Partial';
    }

    return invoice;
  }

  // ===================== STATS & METRICS =====================
  getClinicStats() {
    const totalAppointments = this.appointments.length;
    const confirmedAppointments = this.appointments.filter(a => a.status === 'Confirmed').length;
    const completedAppointments = this.appointments.filter(a => a.status === 'Completed').length;
    const pendingAppointments = this.appointments.filter(a => a.status === 'Pending').length;
    const cancelledAppointments = this.appointments.filter(a => a.status === 'Cancelled').length;

    const totalRevenue = this.invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const outstandingBalance = this.invoices.reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0);
    const totalPatients = this.patients.length;
    const totalDentists = this.dentists.length;

    const todayStr = cairoClock.format(new Date()).slice(0, 10);
    const todaysAppointments = this.appointments.filter(a => a.appointmentDate === todayStr);

    return {
      totalAppointments,
      confirmedAppointments,
      completedAppointments,
      pendingAppointments,
      cancelledAppointments,
      totalRevenue,
      outstandingBalance,
      totalPatients,
      totalDentists,
      todaysAppointmentsCount: todaysAppointments.length,
    };
  }
}

export const clinicStore = new ClinicStore();
