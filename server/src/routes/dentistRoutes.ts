import { Router } from 'express';
import { getDentists, getDentistById, getDentistSlots } from '../controllers/dentistController.js';

const router = Router();

router.get('/', getDentists);
router.get('/:id', getDentistById);
router.get('/:id/slots', getDentistSlots);

export default router;
