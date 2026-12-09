import { z } from 'zod';

export const listOffersSchema = z.object({
  q: z.string().trim().min(1, 'La búsqueda no puede estar vacía').optional(),
  cardId: z.number().int('El cardId tiene que ser un número entero').min(1, 'El cardId no es válido').optional(),
  shopId: z.number().int('El shopId tiene que ser un número entero').min(1, 'El shopId no es válido').optional(),
});