export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type PaymentStatus = 'Paid' | 'Partial' | 'Unpaid' | 'Refunded';

export interface Hours {
  start: string;
  end: string;
}

export interface RosterEntry {
  id: string;
  workingDays: string[];
  shiftStart: string;
  shiftEnd: string;
  dailyHours: Record<string, Hours>;
}

export interface Dentist extends RosterEntry {
  name: string;
  nameAr?: string;
  title: string;
  titleAr?: string;
  specialty: string;
  specialtyAr?: string;
  qualification: string;
  qualificationAr?: string;
  bio: string;
  bioAr?: string;
  avatarUrl: string;
  email: string;
  phone: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  workingDaysAr?: string[];
  slotDurationMinutes: number;
  isActive: boolean;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  nameAr?: string;
  category: 'Preventative' | 'Cosmetic' | 'Restorative' | 'Orthodontics' | 'Surgical' | 'Pediatric' | 'General';
  categoryAr?: string;
  description: string;
  descriptionAr?: string;
  fullDescription: string;
  fullDescriptionAr?: string;
  price: number;
  durationMinutes: number;
  recoveryDays: number;
  imageUrl: string;
  benefits: string[];
  benefitsAr?: string[];
  suitableFor: string[];
  suitableForAr?: string[];
  isActive: boolean;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Other';
  bloodGroup?: string;
  allergies: string[];
  medicalNotes?: string;
  insuranceProvider?: string;
  insurancePolicyNo?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  bookingReference: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  dentistId: string;
  dentistName: string;
  serviceId: string;
  serviceName: string;
  appointmentDate: string;
  timeSlot: string;
  durationMinutes: number;
  status: AppointmentStatus;
  notes?: string;
  cancellationReason?: string;
  isEmergency: boolean;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  appointmentId?: string;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  insuranceCoverage: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  dueDate: string;
  issuedDate: string;
  paidDate?: string;
}

export interface DentalRecord {
  id: string;
  patientId: string;
  recordedDate: string;
  dentistName: string;
  toothNumber?: number;
  diagnosis: string;
  clinicalNotes: string;
  treatmentPerformed: string;
  prescriptions: {
    medicine: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }[];
  xrayNote?: string;
}

export interface AvailableSlot {
  time: string;
  formattedTime: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  isAvailable: boolean;
  reason?: string;
}

export interface ClinicStats {
  totalAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  pendingAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  outstandingBalance: number;
  totalPatients: number;
  totalDentists: number;
  todaysAppointmentsCount: number;
}
