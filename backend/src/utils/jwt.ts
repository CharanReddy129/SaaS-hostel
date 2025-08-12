import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface TokenPayload {
  userId: string;
  organizationId: string;
  email: string;
  roles: string[];
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
}

export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, String(config.jwt.secret), {
    expiresIn: Number(config.jwt.expiresIn)
  });
};

export const generateRefreshToken = (payload: RefreshTokenPayload): string => {
  return jwt.sign(payload, String(config.jwt.refreshSecret), {
    expiresIn: Number(config.jwt.refreshExpiresIn)
  });
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, String(config.jwt.secret)) as TokenPayload;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  return jwt.verify(token, String(config.jwt.refreshSecret)) as RefreshTokenPayload;
};

export const decodeToken = (token: string): TokenPayload | null => {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch {
    return null;
  }
};