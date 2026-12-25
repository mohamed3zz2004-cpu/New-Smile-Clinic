import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';

export const getPatients = (req: Request, res: Response, next: NextFunction) => {
  try {
    const patients = clinicStore.getPatients();
    res.json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};

export const getPatientById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const patient = clinicStore.getPatientById(id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const appointments = clinicStore.getAppointments({ patientId: patient.id });
    const records = clinicStore.getDentalRecords(patient.id);
    const invoices = clinicStore.getInvoices(patient.id);

    res.json({
      success: true,
      data: {
        ...patient,
        appointments,
        records,
        invoices,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPatientRecords = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const records = clinicStore.getDentalRecords(id);
    res.json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

export const getPatientInvoices = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const invoices = clinicStore.getInvoices(id);
    res.json({
      success: true,
      count: invoices.length,
      data: invoices,
    });
  } catch (error) {
    next(error);
  }
};
