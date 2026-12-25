import { SlotQuery } from '../models/schemas.js';
import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';

export const getDentists = (req: Request, res: Response, next: NextFunction) => {
  try {
    const dentists = clinicStore.getDentists();
    res.json({
      success: true,
      count: dentists.length,
      data: dentists,
    });
  } catch (error) {
    next(error);
  }
};

export const getDentistById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const dentist = clinicStore.getDentistById(id);
    if (!dentist) {
      return res.status(404).json({ success: false, message: 'Dentist not found' });
    }
    res.json({ success: true, data: dentist });
  } catch (error) {
    next(error);
  }
};

export const getDentistSlots = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { date, duration } = SlotQuery.parse({ ...req.query, dentistId: id });
    const slots = clinicStore.getAvailableSlots(id, date, duration);
    res.json({
      success: true,
      dentistId: id,
      date,
      count: slots.length,
      availableCount: slots.filter(s => s.isAvailable).length,
      data: slots,
    });
  } catch (error) {
    next(error);
  }
};
