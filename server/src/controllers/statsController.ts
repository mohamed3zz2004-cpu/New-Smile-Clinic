import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';

export const getStats = (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = clinicStore.getClinicStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
