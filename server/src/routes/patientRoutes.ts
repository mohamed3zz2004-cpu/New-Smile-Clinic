import { adminOnly, patientAccess } from '../middleware/auth.js';
import { Router } from 'express';
import { 
  getPatients, 
  getPatientById, 
  getPatientRecords, 
  getPatientInvoices 
} from '../controllers/patientController.js';

const router = Router();

router.get('/', adminOnly, getPatients);
router.get('/:id', patientAccess, getPatientById);
router.use(adminOnly);
router.get('/:id/records', getPatientRecords);
router.get('/:id/invoices', getPatientInvoices);

export default router;
