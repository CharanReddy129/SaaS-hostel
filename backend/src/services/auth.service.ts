import { prisma } from '../config/database';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  organizationName: string;
  subdomain: string;
}

interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  async signup(data: SignupData) {
    const { email, password, firstName, lastName, phone, organizationName, subdomain } = data;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Check if subdomain already exists
    const existingOrg = await prisma.organization.findUnique({
      where: { subdomain },
    });

    if (existingOrg) {
      throw new Error('Subdomain already taken');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create organization and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create organization
      const organization = await tx.organization.create({
        data: {
          name: organizationName,
          subdomain,
          settings: {},
        },
      });

      // Create user
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          phone,
          organizationId: organization.id,
        },
      });

      // Assign admin role
      await tx.userRole.create({
        data: {
          userId: user.id,
          role: 'ADMIN',
        },
      });

      return { user, organization };
    });

    // Generate tokens
    const tokenPayload = {
      userId: result.user.id,
      organizationId: result.organization.id,
      email: result.user.email,
      roles: ['ADMIN'],
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshTokenId = uuidv4();
    const refreshToken = generateRefreshToken({
      userId: result.user.id,
      tokenId: refreshTokenId,
    });

    // Store refresh token in Redis (implementation needed)
    // await redis.set(`refresh_token:${refreshTokenId}`, result.user.id, 'EX', 7 * 24 * 60 * 60);

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        organizationId: result.organization.id,
        roles: ['ADMIN'],
      },
      organization: {
        id: result.organization.id,
        name: result.organization.name,
        subdomain: result.organization.subdomain,
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: 900, // 15 minutes
      },
    };
  }

  async login(data: LoginData) {
    const { email, password } = data;

    // Find user with roles
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organization: true,
        roles: true,
      },
    });

    if (!user || !user.isActive) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Get user roles
    const roles = user.roles.map((role) => role.role);

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      organizationId: user.organizationId,
      email: user.email,
      roles,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshTokenId = uuidv4();
    const refreshToken = generateRefreshToken({
      userId: user.id,
      tokenId: refreshTokenId,
    });

    // Store refresh token in Redis (implementation needed)
    // await redis.set(`refresh_token:${refreshTokenId}`, user.id, 'EX', 7 * 24 * 60 * 60);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        organizationId: user.organizationId,
        roles,
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: 900, // 15 minutes
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      // Verify token exists in Redis (implementation needed)
      // const exists = await redis.exists(`refresh_token:${payload.tokenId}`);
      // if (!exists) {
      //   throw new Error('Invalid refresh token');
      // }

      // Get user with roles
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: {
          roles: true,
        },
      });

      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      // Get user roles
      const roles = user.roles.map((role) => role.role);

      // Generate new access token
      const tokenPayload = {
        userId: user.id,
        organizationId: user.organizationId,
        email: user.email,
        roles,
      };

      const accessToken = generateAccessToken(tokenPayload);

      return {
        accessToken,
        expiresIn: 900, // 15 minutes
      };
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  async logout(_userId: string, refreshToken?: string) {
    // If refresh token provided, remove it from Redis
    if (refreshToken) {
      try {
        // const payload = verifyRefreshToken(refreshToken);
        // await redis.del(`refresh_token:${payload.tokenId}`);
      } catch (error) {
        logger.error('Error removing refresh token:', error);
      }
    }

    // Additional logout logic if needed
    return { success: true };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isPasswordValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    return { success: true };
  }
}

export const authService = new AuthService();