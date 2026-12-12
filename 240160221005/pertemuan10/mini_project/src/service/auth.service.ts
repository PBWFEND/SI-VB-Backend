import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../client';
import ApiError from '../utils/ApiError';
import { RegisterInput, LoginInput, PublicUser, AuthResult, JwtPayload } from '../types/auth';

const SALT_ROUNDS = 10;

const toPublicUser = (user: any): PublicUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const signToken = (user: PublicUser): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET belum dikonfigurasi');

  const payload: JwtPayload = {
    sub: String(user.id),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, secret, { expiresIn: process.env.JWT_EXPIRES_IN ?? '15m' } as jwt.SignOptions);
};

export const register = async (input: RegisterInput): Promise<AuthResult> => {
  const email = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email sudah terdaftar', [{ field: 'email', message: 'email sudah digunakan' }]);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const created = await prisma.user.create({
    data: {
      email,
      password: passwordHash,
      name: input.name?.trim(),
      role: 'MAHASISWA', // Default role untuk registrasi publik
    },
  });

  const user = toPublicUser(created);
  return { user, token: signToken(user) };
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  const email = input.email.trim().toLowerCase();
  const found = await prisma.user.findUnique({ where: { email } });

  if (!found) {
    throw new ApiError(401, 'Email atau password salah');
  }

  const passwordOk = await bcrypt.compare(input.password, found.password);
  if (!passwordOk) {
    throw new ApiError(401, 'Email atau password salah');
  }

  const user = toPublicUser(found);
  return { user, token: signToken(user) };
};