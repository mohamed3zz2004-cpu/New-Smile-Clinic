import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';
import { CreateInvoiceSchema, UpdatePaymentSchema } from '../models/schemas.js';

export const getInvoices = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { patientId } = req.query;
    const invoices = clinicStore.getInvoices(patientId as string);

    const totalBilled = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalCollected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const totalOutstanding = invoices.reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0);

    res.json({
      success: true,
      count: invoices.length,
      summary: {
        totalBilled,
        totalCollected,
        totalOutstanding,
      },
      data: invoices,
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const invoice = clinicStore.getInvoiceById(id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

export const createInvoice = (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateInvoiceSchema.parse(req.body);
    const invoice = clinicStore.createInvoice(validatedData);

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePayment = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { paidAmount, paymentMethod } = UpdatePaymentSchema.parse(req.body);

    const updatedInvoice = clinicStore.updateInvoicePayment(id, paidAmount, paymentMethod);
    res.json({
      success: true,
      message: `Payment of EGP ${paidAmount} applied. Invoice status is now ${updatedInvoice.paymentStatus}`,
      data: updatedInvoice,
    });
  } catch (error) {
    next(error);
  }
};
