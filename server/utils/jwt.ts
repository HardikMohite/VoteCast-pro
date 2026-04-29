import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { Response } from 'express';

dotenv.config();

const SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';

export const generateToken = (payload: { id: number; role: 'ADMIN' | 'VOTER' }) => {
  return jwt.sign(payload, SECRET, { expiresIn: '15m' }); // Short lived access token
};

export const generateRefreshToken = (payload: { id: number; role: 'ADMIN' | 'VOTER' }) => {
    return jwt.sign(payload, SECRET, { expiresIn: '7d' }); // Long lived refresh token
};

export const setAuthCookies = (res: Response, token: string, refreshToken: string) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

export const clearAuthCookies = (res: Response) => {
    res.clearCookie('token');
    res.clearCookie('refreshToken');
};
