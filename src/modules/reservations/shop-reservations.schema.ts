import { z } from 'zod';

export const pickupSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^MNT-[A-Z0-9]{4}$/, 'El código tiene el formato MNT-XXXX'),
});
