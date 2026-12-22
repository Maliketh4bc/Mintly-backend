import { z } from 'zod';

export const reservationStatusSchema = z.enum(['ACTIVE', 'PICKED_UP', 'CANCELLED', 'EXPIRED'], 'Estado de reserva no válido');

export type ApiReservationStatus = z.infer<typeof reservationStatusSchema>;

export const createReservationSchema = z.object({
  offerIds: z.array(z.number().int('El id de la oferta tiene que ser un número entero').min(1, 'El id de la oferta no es válido')).min(1, 'Tienes que reservar al menos una oferta'),
});