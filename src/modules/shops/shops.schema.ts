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

export const createOfferSchema = z.object({
  cardId: z.number().int('El cardId tiene que ser un número entero').min(1, 'El cardId no es válido'),
  price: z.number().min(0.01, 'El precio tiene que ser mayor que 0'),
  condition: z.string().min(1, 'El estado es obligatorio'),
  stock: z.number().int('Las unidades tienen que ser un número entero').min(1, 'Tiene que haber al menos 1 unidad'),
});

export const updateOfferSchema = z.object({
  price: z.number().min(0.01, 'El precio tiene que ser mayor que 0').optional(),
  condition: z.string().min(1, 'El estado es obligatorio').optional(),
  stock: z.number().int('Las unidades tienen que ser un número entero').min(0, 'Las unidades no pueden ser negativas').optional(),
  active: z.boolean().optional(),
});

export type UpdateShopInput = z.infer<typeof updateShopSchema>;
