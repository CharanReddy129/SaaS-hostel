import { Request, Response } from 'express';
import { hostelService } from '../services/hostel.service';
import { logger } from '../utils/logger';

export class HostelController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      const hostel = await hostelService.create({
        ...req.body,
        organizationId,
      });

      res.status(201).json({
        success: true,
        data: hostel,
      });
    } catch (error: any) {
      logger.error('Create hostel error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create hostel',
        },
      });
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      const { page = 1, limit = 20, search } = req.query;
      
      const result = await hostelService.list({
        organizationId,
        page: Number(page),
        limit: Number(limit),
        search: search as string,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      logger.error('List hostels error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to list hostels',
        },
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      const { id } = req.params;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      const hostel = await hostelService.findById(id, organizationId);

      res.status(200).json({
        success: true,
        data: hostel,
      });
    } catch (error: any) {
      logger.error('Get hostel error:', error);
      
      if (error.message === 'Hostel not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Hostel not found',
          },
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Failed to get hostel',
          },
        });
      }
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      const { id } = req.params;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      const hostel = await hostelService.update(id, organizationId, req.body);

      res.status(200).json({
        success: true,
        data: hostel,
      });
    } catch (error: any) {
      logger.error('Update hostel error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update hostel',
        },
      });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      const { id } = req.params;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      await hostelService.delete(id, organizationId);

      res.status(200).json({
        success: true,
        message: 'Hostel deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete hostel error:', error);
      
      if (error.message === 'Cannot delete hostel with active tenants') {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: error.message,
          },
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Failed to delete hostel',
          },
        });
      }
    }
  }

  async assignOwner(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      const { id } = req.params;
      const { userId } = req.body;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      const result = await hostelService.assignOwner(id, userId, organizationId);

      res.status(200).json({
        success: true,
        message: 'Owner assigned successfully',
        data: result,
      });
    } catch (error: any) {
      logger.error('Assign owner error:', error);
      
      if (error.message === 'Hostel not found' || error.message === 'User not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        });
      } else if (error.message === 'User is already an owner of this hostel') {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: error.message,
          },
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Failed to assign owner',
          },
        });
      }
    }
  }

  async removeOwner(req: Request, res: Response): Promise<void> {
    try {
      const organizationId = req.user?.organizationId;
      const { id, userId } = req.params;
      
      if (!organizationId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Organization ID is required',
          },
        });
        return;
      }

      await hostelService.removeOwner(id, userId, organizationId);

      res.status(200).json({
        success: true,
        message: 'Owner removed successfully',
      });
    } catch (error: any) {
      logger.error('Remove owner error:', error);
      
      if (error.message === 'Hostel not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Failed to remove owner',
          },
        });
      }
    }
  }
}

export const hostelController = new HostelController();