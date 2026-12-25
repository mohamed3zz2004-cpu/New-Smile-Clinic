import { z } from 'zod';

/**
 * Mongoose Schema Definitions (Document structure reference)
 * This structure corresponds 1:1 with Mongoose Schema objects:
 * const AppointmentSchema = new mongoose.Schema({ ... });
 */
export const MongooseSchemaDefinitions = {
  Dentist: {
    name: { type: String, required: true },
    title: { type: String, required: true },
    specialty: { type: String, required: true },
    qualification: { type: String, required: true },
    bio: { type: String, required: true },
    avatarUrl: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    experienceYears: { type: Number, required: true },
    rating: { type: Number, default: 4.9 },
    reviewsCount: { type: Number, default: 120 },
    workingDays: [{ type: String }],
    shiftStart: { type: String, default: '09:00' },
    shiftEnd: { type: String, default: '17:00' },
    slotDurationMinutes: { type: Number, default: 45 },
    isActive: { type: Boolean, default: true },
  },
  Service: {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    fullDescription: { type: String, required: true },
    price: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    recoveryDays: { type: Number, default: 0 },
    imageUrl: { type: String, required: true },
    benefits: [{ type: String }],
    suitableFor: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  Patient: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    phone: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    gender: { type: String, enum: ['Female', 'Male', 'Other'], required: true },
    bloodGroup: { type: String },
    allergies: [{ type: String }],
    medicalNotes: { type: String },
    insuranceProvider: { type: String },
    insurancePolicyNo: { type: String },
    emergencyContactName: { type: String },
    emergencyContactPhone: { type: String },
  },
  Appointment: {
    bookingReference: { type: String, required: true, unique: true, index: true },
    patientId: { type: 'ObjectId', ref: 'Patient', required: true },
    dentistId: { type: 'ObjectId', ref: 'Dentist', required: true },
    serviceId: { type: 'ObjectId', ref: 'Service', required: true },
    appointmentDate: { type: String, required: true, index: true },
    timeSlot: { type: String, required: true },
    durationMinutes: { type: Number, default: 45 },
    status: { 
      type: String, 
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], 
      default: 'Confirmed' 
    },
    notes: { type: String },
    cancellationReason: { type: String },
    isEmergency: { type: Boolean, default: false },
    price: { type: Number, required: true },
  },
  Invoice: {
    invoiceNumber: { type: String, required: true, unique: true },
    patientId: { type: 'ObjectId', ref: 'Patient', required: true },
    appointmentId: { type: 'ObjectId', ref: 'Appointment' },
    items: [{
      description: { type: String, required: true },
      quantity: { type: Number, default: 1 },
      unitPrice: { type: Number, required: true },
      total: { type: Number, required: true }
    }],
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    insuranceCoverage: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    paymentStatus: { 
      type: String, 
      enum: ['Paid', 'Partial', 'Unpaid', 'Refunded'], 
      default: 'Unpaid' 
    },
    dueDate: { type: String, required: true },
    issuedDate: { type: String, required: true },
    paidDate: { type: String }
  }
};

/**
 * Zod Validation Schemas for API Requests
 */
export const ServiceInput = z.object({
  name: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  category: z.enum(['Preventative', 'Cosmetic', 'Restorative', 'Orthodontics', 'Surgical', 'Pediatric', 'General']).optional(),
  categoryAr: z.string().optional(),
  price: z.number().nonnegative(),
  durationMinutes: z.number().int().positive().max(480),
  recoveryDays: z.number().int().nonnegative().optional(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  fullDescription: z.string().optional(),
  fullDescriptionAr: z.string().optional(),
  benefits: z.array(z.string()).optional(),
  benefitsAr: z.array(z.string()).optional(),
  suitableFor: z.array(z.string()).optional(),
  suitableForAr: z.array(z.string()).optional(),
  imageUrl: z.url({ protocol: /^https?$/ }).optional(),
  isActive: z.boolean().optional(),
});

export const SlotQuery = z.object({
  dentistId: z.string().min(1),
  date: z.iso.date(),
  duration: z.coerce.number().int().positive().max(1440).default(30),
});

export const CreateAppointmentSchema = z.object({
  dentistId: z.string().min(1, 'Dentist is required'),
  serviceId: z.string().min(1, 'Service is required'),
  appointmentDate: z.iso.date(),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, 'Valid time slot (HH:MM) is required'),
  isEmergency: z.boolean().optional().default(false),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
  patient: z.object({
    firstName: z.string().trim().max(100).min(2, 'First name must be at least 2 characters'),
    lastName: z.string().trim().max(100).min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Valid email address is required'),
    phone: z.string().trim().max(30).regex(/^[+0-9 ()-]+$/).min(7, 'Valid contact phone number is required'),
    dateOfBirth: z.iso.date().refine(date => date <= new Date().toISOString().slice(0, 10)),
    gender: z.enum(['Female', 'Male', 'Other']),
    insuranceProvider: z.string().optional(),
    insurancePolicyNo: z.string().optional(),
    allergies: z.array(z.string()).optional().default([]),
  }),
});

export const RescheduleAppointmentSchema = z.object({
  newDate: z.iso.date(),
  newTimeSlot: z.string().regex(/^\d{2}:\d{2}$/, 'Valid time slot (HH:MM) is required'),
  dentistId: z.string().optional(),
});

export const UpdateAppointmentStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Cancelled', 'Completed']),
  cancellationReason: z.string().optional(),
});

export const CreateInvoiceSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  appointmentId: z.string().optional(),
  items: z.array(z.object({
    description: z.string().min(1, 'Item description is required'),
    quantity: z.number().int().min(1),
    unitPrice: z.number().min(0),
    total: z.number().min(0),
  }).transform(item => ({ ...item, total: item.quantity * item.unitPrice }))).min(1, 'At least one item is required'),
  taxAmount: z.number().min(0).default(0),
  discountAmount: z.number().min(0).default(0),
  insuranceCoverage: z.number().min(0).default(0),
  dueDate: z.iso.date(),
});

export const UpdatePaymentSchema = z.object({
  paidAmount: z.number().positive(),
  paymentMethod: z.string().min(1, 'Payment method is required'),
});
