import { ServiceInput } from '../models/schemas.js';
import { accessFor } from '../middleware/auth.js';
import { Request, Response, NextFunction } from 'express';
import { clinicStore } from '../data/store.js';

export const getServices = (req: Request, res: Response, next: NextFunction) => {
  try {
    const includeInactive = req.query.includeInactive === 'true' && accessFor(req)?.role === 'admin';
    const services = clinicStore.getServices(includeInactive);
    res.json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const service = clinicStore.getServiceById(id);
    if (!service || (!service.isActive && accessFor(req)?.role !== 'admin')) {
      return res.status(404).json({ success: false, message: 'Dental service not found' });
    }
    res.json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

export const createService = (req: Request, res: Response, next: NextFunction) => {
  try {
    const newService = clinicStore.createService(ServiceInput.parse(req.body));
    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: newService,
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updated = clinicStore.updateService(id, ServiceInput.partial().parse(req.body));
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }
    res.json({
      success: true,
      message: 'Service updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const success = clinicStore.deleteService(id);
    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }
    res.json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
