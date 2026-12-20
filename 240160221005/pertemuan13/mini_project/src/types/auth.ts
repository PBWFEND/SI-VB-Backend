export const ROLE_VALUES = ['DOSEN', 'MAHASISWA'] as const;
export type Role = typeof ROLE_VALUES[number];

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: number;
  email: string;
  name: string | null;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}