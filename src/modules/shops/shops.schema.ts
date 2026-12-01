import { z } from 'zod';

export const updateShopSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(80, 'El nombre no puede tener más de 80 caracteres').optional(),
  address: z.string().min(1, 'La dirección es obligatoria').optional(),
  city: z.string().min(1, 'La ciudad es obligatoria').optional(),
  openingHours: z.string().min(1, 'El horario es obligatorio').optional(),
  phone: z.string().regex(/^\+?[0-9 .-]{9,15}$/, 'Teléfono inválido').optional(),
  email: z.string().email('Email inválido').optional(),
  website: z.string().url('URL inválida').optional(),
});

export type UpdateShopInput = z.infer<typeof updateShopSchema>;
