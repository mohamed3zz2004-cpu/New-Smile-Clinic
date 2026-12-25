import { adminOnly, cancelAccess, bookingAccess, rateLimit } from '../middleware/auth.js';
import { Router } from 'express';
import { 
  getAppointments, 
  getAppointmentById, 
  getAvailableSlots, 
  createAppointment, 
  updateAppointmentStatus, 
  rescheduleAppointment 
} from '../controllers/appointmentController.js';

const router = Router();

router.get('/', adminOnly, getAppointments);
router.get('/available-slots', getAvailableSlots);
router.get('/:id', bookingAccess, getAppointmentById);
router.post('/', rateLimit('book', 15), createAppointment);
router.patch('/:id/status', cancelAccess, updateAppointmentStatus);
router.patch('/:id/reschedule', bookingAccess, rescheduleAppointment);

export default router;
