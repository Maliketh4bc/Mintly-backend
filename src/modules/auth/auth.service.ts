import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../../config/env.js';
import { createUser, findUserByEmail } from '../users/users.service.js';

function signToken(user: { id: number; email: string; role: Role }) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(email: string, username: string, password: string) {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new Error('Email ya registrado');
  }

  const hash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  const user = await createUser(email, username, hash);
  const token = signToken(user);

  return { user, token };
}

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error('Credenciales inválidas');
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new Error('Credenciales inválidas');
  }

  const token = signToken(user);

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      elo: user.elo,
      role: user.role,
      createdAt: user.createdAt,
    },
    token,
  };
}
