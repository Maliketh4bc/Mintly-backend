import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.number().int('La página tiene que ser un número entero').min(1, 'La página mínima es 1'),
  limit: z.number().int('El límite tiene que ser un número entero').min(1, 'El límite mínimo es 1').max(50, 'El límite máximo es 50'),
});

export function getSkipTake(page: number, limit: number) {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function buildPage<T>(data: T[], total: number, page: number, limit: number) {
  return { data, page, limit, total };
}