import { accessFor, issueSession } from '../middleware/auth.js';
import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';
import { 
  SlotQuery,
  CreateAppointmentSchema, 
  RescheduleAppointmentSchema, 
  UpdateAppointmentStatusSchema 
} from '../models/schemas.js';
import { sendBookingConfirmationEmail } from '../services/emailService.js';

export const getAppointments = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { patientId, dentistId, date, status } = req.query;
    const appointments = clinicStore.getAppointments({
      patientId: patientId as string,
      dentistId: dentistId as string,
      date: date as string,
      status: status as string,
    });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const appointment = clinicStore.getAppointmentById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

export const getAvailableSlots = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { dentistId, date, duration } = SlotQuery.parse(req.query);
    const slots = clinicStore.getAvailableSlots(dentistId, date, duration);
    res.json({
      success: true,
      dentistId,
      date,
      totalSlots: slots.length,
      availableSlotsCount: slots.filter(s => s.isAvailable).length,
      data: slots,
    });
  } catch (error) {
    next(error);
  }
};

export const createAppointment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateAppointmentSchema.parse(req.body);
    const result = clinicStore.createAppointment(validatedData);

    const service = clinicStore.getServiceById(result.appointment.serviceId);
    const dentist = clinicStore.getDentistById(result.appointment.dentistId);

    // Send email confirmation to patient
    let emailStatus = 'failed';
    try {
      const emailLog = await sendBookingConfirmationEmail({
        appointment: result.appointment,
        patient: result.patient,
        service,
        dentist,
        invoice: result.invoice,
      });
      emailStatus = emailLog.status;
    } catch {
      console.error('[createAppointment] Failed to dispatch email');
    }

    res.status(201).json({
      success: true,
      message: 'Appointment successfully scheduled and confirmed',
      data: {
        appointment: result.appointment,
        patient: result.patient,
        invoice: result.invoice,
        emailStatus,
        bookingToken: issueSession({ role: 'booking', patientId: result.patient.id, appointmentId: result.appointment.id }),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, cancellationReason } = UpdateAppointmentStatusSchema.parse(req.body);

    const appointment = clinicStore.getAppointmentById(id);
    if (accessFor(req)?.role === 'booking' && appointment?.status !== 'Confirmed' && appointment?.status !== 'Pending') {
      return res.status(403).json({ success: false, message: 'Appointment is no longer active' });
    }
    const updated = clinicStore.updateAppointmentStatus(id, status, cancellationReason);
    res.json({
      success: true,
      message: `Appointment marked as ${status}`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const rescheduleAppointment = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { newDate, newTimeSlot, dentistId } = RescheduleAppointmentSchema.parse(req.body);

    const appointment = clinicStore.getAppointmentById(id);
    if (accessFor(req)?.role === 'booking' && appointment?.status !== 'Confirmed' && appointment?.status !== 'Pending') {
      return res.status(403).json({ success: false, message: 'Appointment is no longer active' });
    }
    const updated = clinicStore.rescheduleAppointment(id, newDate, newTimeSlot, dentistId);
    res.json({
      success: true,
      message: 'Appointment successfully rescheduled',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
