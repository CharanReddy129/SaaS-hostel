import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

export const requireRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const userRoles = req.user.roles;
      const hasRequiredRole = allowedRoles.some(role => userRoles.includes(role));

      if (!hasRequiredRole) {
        res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Insufficient permissions',
          },
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('RBAC middleware error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Authorization failed',
        },
      });
    }
  };
};

export const requireHostelAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    const hostelId = req.params.hostelId || req.body.hostelId;
    
    if (!hostelId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Hostel ID is required',
        },
      });
      return;
    }

    // Check if user is admin (has access to all hostels)
    if (req.user.roles.includes('ADMIN')) {
      next();
      return;
    }

    // Check if user is owner of the specific hostel
    const userRole = await prisma.userRole.findFirst({
      where: {
        userId: req.user.userId,
        hostelId: hostelId,
        role: 'OWNER',
      },
    });

    if (!userRole) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied to this hostel',
        },
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('Hostel access middleware error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Authorization failed',
      },
    });
  }
};

export const requireOrganizationAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    const organizationId = req.params.organizationId || req.body.organizationId;
    
    if (!organizationId) {
      // If no organizationId is provided, use the user's organizationId
      next();
      return;
    }

    // Check if user belongs to the organization
    if (req.user.organizationId !== organizationId) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied to this organization',
        },
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('Organization access middleware error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Authorization failed',
      },
    });
  }
};