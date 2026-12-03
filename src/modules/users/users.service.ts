import bcrypt from 'bcrypt';
import { prisma } from '../../config/db.js';
import { env } from '../../config/env.js';
import { getSkipTake, buildPage } from '../../utils/pagination.js';


const userSelect = { id: true, email: true, username: true, elo: true, role: true, createdAt: true };
export async function listUsers(page: number, limit: number) {
  const { skip, take } = getSkipTake(page, limit);

  const users = await prisma.user.findMany({
    select: userSelect,
    orderBy: { id: 'asc' },
    skip,
    take,
  });

  const total = await prisma.user.count();

  return buildPage(users, total, page, limit);
}


export async function findUserById(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });
}

export async function updateUser(id: number, data: { email?: string; username?: string }) {
  return prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });
}

export async function updateProfile(userId: number, data: { email?: string; username?: string }) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: userSelect,
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}

export async function createUser(email: string, username: string, passwordHash: string) {
  return prisma.user.create({
    data: { email, username, passwordHash },
    select: userSelect,
  });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function changePassword(userId: number, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new Error('Usuario no encontrado');
  }

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) {
    throw new Error('Contraseña actual incorrecta');
  }

  const newHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });
  

  return { message: 'Contraseña actualizada correctamente' };
}