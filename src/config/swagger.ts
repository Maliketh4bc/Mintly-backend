import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';

const servers = [
  {
    url: `http://localhost:${env.PORT}`,
    description: 'Servidor de desarrollo',
  },
];

if (env.PUBLIC_URL) {
  servers.unshift({
    url: env.PUBLIC_URL,
    description: 'Servidor publicado',
  });
}

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Mintly',
      version: '1.0.0',
      description: 'API REST de Mintly con autenticación JWT y validación con Zod',
    },
    servers,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            email: { type: 'string', format: 'email' },
            username: { type: 'string' },
            elo: { type: 'integer' },
            role: { type: 'string', enum: ['CLIENT', 'SHOP'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        RegisterInput: {
          type: 'object',
          required: ['email', 'username', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            username: { type: 'string', minLength: 3 },
            password: { type: 'string', minLength: 8 },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: { type: 'string', description: 'Token JWT' },
          },
        },
        UpdateProfileInput: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            username: { type: 'string', minLength: 3 },
          },
        },
        ChangePasswordInput: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: { type: 'string' },
            newPassword: { type: 'string', minLength: 8 },
          },
        },
        UsersPage: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registro e inicio de sesión' },
      { name: 'Users', description: 'Gestión de usuarios y del perfil propio' },
    ],
  },
  apis: ['./src/modules/**/*.routes.ts', './src/docs/*.yaml'],
};

export const swaggerSpec = swaggerJsdoc(options);