import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import { Prisma } from '@prisma/client';

interface CreateHostelData {
  name: string;
  address: string;
  contactInfo: {
    phone: string;
    email: string;
    manager: string;
  };
  organizationId: string;
}

interface UpdateHostelData {
  name?: string;
  address?: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    manager?: string;
  };
}

interface ListHostelsParams {
  organizationId: string;
  page?: number;
  limit?: number;
  search?: string;
}

export class HostelService {
  async create(data: CreateHostelData) {
    try {
      const hostel = await prisma.hostel.create({
        data: {
          name: data.name,
          address: data.address,
          contactInfo: data.contactInfo,
          organizationId: data.organizationId,
        },
        include: {
          _count: {
            select: {
              rooms: true,
            },
          },
        },
      });

      return hostel;
    } catch (error) {
      logger.error('Error creating hostel:', error);
      throw error;
    }
  }

  async findById(id: string, organizationId: string) {
    try {
      const hostel = await prisma.hostel.findFirst({
        where: {
          id,
          organizationId,
        },
        include: {
          _count: {
            select: {
              rooms: true,
            },
          },
          rooms: {
            include: {
              _count: {
                select: {
                  beds: true,
                },
              },
            },
          },
          userRoles: {
            where: {
              role: 'OWNER',
            },
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });

      if (!hostel) {
        throw new Error('Hostel not found');
      }

      // Calculate statistics
      const stats = await this.getHostelStatistics(id);

      return {
        ...hostel,
        statistics: stats,
        owners: hostel.userRoles.map((role) => role.user),
      };
    } catch (error) {
      logger.error('Error finding hostel:', error);
      throw error;
    }
  }

  async list(params: ListHostelsParams) {
    const { organizationId, page = 1, limit = 20, search } = params;
    const skip = (page - 1) * limit;

    try {
      const where: Prisma.HostelWhereInput = {
        organizationId,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [hostels, total] = await Promise.all([
        prisma.hostel.findMany({
          where,
          skip,
          take: limit,
          include: {
            _count: {
              select: {
                rooms: true,
              },
            },
            userRoles: {
              where: {
                role: 'OWNER',
              },
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        }),
        prisma.hostel.count({ where }),
      ]);

      // Get statistics for each hostel
      const hostelsWithStats = await Promise.all(
        hostels.map(async (hostel) => {
          const stats = await this.getHostelStatistics(hostel.id);
          return {
            ...hostel,
            ...stats,
            owners: hostel.userRoles.map((role) => role.user),
          };
        })
      );

      return {
        hostels: hostelsWithStats,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error listing hostels:', error);
      throw error;
    }
  }

  async update(id: string, organizationId: string, data: UpdateHostelData) {
    try {
      const hostel = await prisma.hostel.update({
        where: {
          id,
          organizationId,
        },
        data: {
          ...(data.name && { name: data.name }),
          ...(data.address && { address: data.address }),
          ...(data.contactInfo && { contactInfo: data.contactInfo }),
        },
        include: {
          _count: {
            select: {
              rooms: true,
            },
          },
        },
      });

      return hostel;
    } catch (error) {
      logger.error('Error updating hostel:', error);
      throw error;
    }
  }

  async delete(id: string, organizationId: string) {
    try {
      // Check if hostel has active tenants
      const activeTenants = await prisma.tenantStay.count({
        where: {
          status: 'ACTIVE',
          bed: {
            room: {
              hostelId: id,
            },
          },
        },
      });

      if (activeTenants > 0) {
        throw new Error('Cannot delete hostel with active tenants');
      }

      await prisma.hostel.delete({
        where: {
          id,
          organizationId,
        },
      });

      return { success: true };
    } catch (error) {
      logger.error('Error deleting hostel:', error);
      throw error;
    }
  }

  async assignOwner(hostelId: string, userId: string, organizationId: string) {
    try {
      // Verify hostel belongs to organization
      const hostel = await prisma.hostel.findFirst({
        where: {
          id: hostelId,
          organizationId,
        },
      });

      if (!hostel) {
        throw new Error('Hostel not found');
      }

      // Verify user belongs to organization
      const user = await prisma.user.findFirst({
        where: {
          id: userId,
          organizationId,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Check if user is already an owner
      const existingRole = await prisma.userRole.findFirst({
        where: {
          userId,
          hostelId,
          role: 'OWNER',
        },
      });

      if (existingRole) {
        throw new Error('User is already an owner of this hostel');
      }

      // Create owner role
      const userRole = await prisma.userRole.create({
        data: {
          userId,
          hostelId,
          role: 'OWNER',
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      return userRole;
    } catch (error) {
      logger.error('Error assigning owner:', error);
      throw error;
    }
  }

  async removeOwner(hostelId: string, userId: string, organizationId: string) {
    try {
      // Verify hostel belongs to organization
      const hostel = await prisma.hostel.findFirst({
        where: {
          id: hostelId,
          organizationId,
        },
      });

      if (!hostel) {
        throw new Error('Hostel not found');
      }

      await prisma.userRole.deleteMany({
        where: {
          userId,
          hostelId,
          role: 'OWNER',
        },
      });

      return { success: true };
    } catch (error) {
      logger.error('Error removing owner:', error);
      throw error;
    }
  }

  private async getHostelStatistics(hostelId: string) {
    try {
      const [totalBeds, occupiedBeds, totalRooms, totalTenants] = await Promise.all([
        prisma.bed.count({
          where: {
            room: {
              hostelId,
            },
          },
        }),
        prisma.bed.count({
          where: {
            room: {
              hostelId,
            },
            status: 'OCCUPIED',
          },
        }),
        prisma.room.count({
          where: {
            hostelId,
          },
        }),
        prisma.tenantStay.count({
          where: {
            status: 'ACTIVE',
            bed: {
              room: {
                hostelId,
              },
            },
          },
        }),
      ]);

      const vacantBeds = totalBeds - occupiedBeds;
      const occupancyRate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0;

      return {
        totalBeds,
        occupiedBeds,
        vacantBeds,
        occupancyRate: Math.round(occupancyRate * 10) / 10,
        totalRooms,
        totalTenants,
      };
    } catch (error) {
      logger.error('Error calculating hostel statistics:', error);
      return {
        totalBeds: 0,
        occupiedBeds: 0,
        vacantBeds: 0,
        occupancyRate: 0,
        totalRooms: 0,
        totalTenants: 0,
      };
    }
  }
}

export const hostelService = new HostelService();