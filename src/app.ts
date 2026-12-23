import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middleware/error.js';
import { env } from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import cardsRoutes from './modules/cards/cards.routes.js';
import collectionRoutes from './modules/collection/collection.routes.js';
import shopsRoutes from './modules/shops/shops.routes.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import offersRoutes from './modules/offers/offers.routes.js';
import reservationsRoutes from './modules/reservations/reservations.routes.js';
import shopReservationsRoutes from './modules/reservations/shop-reservations.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS === '*' ? '*' : env.CORS_ORIGINS.split(',') }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/collection', collectionRoutes);
app.use('/api/shops/me/reservations', shopReservationsRoutes);
app.use('/api/shops', shopsRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/reservations', reservationsRoutes);

app.use(errorHandler);

export default app;