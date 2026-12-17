import { z } from 'zod';

// Estados que entiende la API: los tres que se guardan y EXPIRED, que se calcula
export const reservationStatusSchema = z.enum(['ACTIVE', 'PICKED_UP', 'CANCELLED', 'EXPIRED'], 'Estado de reserva no válido');

export type ApiReservationStatus = z.infer<typeof reservationStatusSchema>;
