import { adminOnly, bookingAccess, rateLimit } from '../middleware/auth.js';
import { Router, Request, Response, NextFunction } from 'express';
import { 
  getSentEmails, 
  getSentEmailByAppointmentId, 
  sendBookingConfirmationEmail 
} from '../services/emailService.js';
import { clinicStore } from '../data/store.js';

const router = Router();

router.get('/emails', adminOnly, (req: Request, res: Response, next: NextFunction) => {
  try {
    const emails = getSentEmails();
    res.json({
      success: true,
      count: emails.length,
      data: emails,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/emails/:appointmentId', adminOnly, (req: Request, res: Response, next: NextFunction) => {
  try {
    const { appointmentId } = req.params;
    const email = getSentEmailByAppointmentId(appointmentId);
    if (!email) {
      return res.status(404).json({ success: false, message: 'No email found for this appointment' });
    }
    res.json({ success: true, data: email });
  } catch (error) {
    next(error);
  }
});

router.post('/resend/:id', bookingAccess, rateLimit('resend', 5), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: appointmentId } = req.params;
    const appointment = clinicStore.getAppointmentById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const patient = clinicStore.getPatientById(appointment.patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const service = clinicStore.getServiceById(appointment.serviceId);
    const dentist = clinicStore.getDentistById(appointment.dentistId);

    const emailLog = await sendBookingConfirmationEmail({
      appointment,
      patient,
      service,
      dentist,
    });

    res.json({
      success: true,
      message: emailLog.status,
      data: emailLog,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
