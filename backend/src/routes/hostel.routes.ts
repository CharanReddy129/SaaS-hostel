import { Router } from 'express';
import { hostelController } from '../controllers/hostel.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody, validateQuery, validate } from '../middleware/validation.middleware';
import {
  createHostelSchema,
  updateHostelSchema,
  getHostelSchema,
  listHostelsSchema,
  assignOwnerSchema,
} from '../validators/hostel.validator';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List hostels (Admin and Owner can access)
router.get(
  '/',
  requireRole(['ADMIN', 'OWNER']),
  validateQuery(listHostelsSchema.shape.query),
  hostelController.list
);

// Create hostel (Admin only)
router.post(
  '/',
  requireRole(['ADMIN']),
  validateBody(createHostelSchema.shape.body),
  hostelController.create
);

// Get hostel by ID (Admin and Owner can access)
router.get(
  '/:id',
  requireRole(['ADMIN', 'OWNER']),
  validate(getHostelSchema),
  hostelController.getById
);

// Update hostel (Admin only)
router.put(
  '/:id',
  requireRole(['ADMIN']),
  validate(updateHostelSchema),
  hostelController.update
);

// Delete hostel (Admin only)
router.delete(
  '/:id',
  requireRole(['ADMIN']),
  validate(getHostelSchema),
  hostelController.delete
);

// Assign owner to hostel (Admin only)
router.post(
  '/:id/assign-owner',
  requireRole(['ADMIN']),
  validate(assignOwnerSchema),
  hostelController.assignOwner
);

// Remove owner from hostel (Admin only)
router.delete(
  '/:id/owners/:userId',
  requireRole(['ADMIN']),
  hostelController.removeOwner
);

export default router;