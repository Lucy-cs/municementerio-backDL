import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import { corsOptions } from './src/config/cors.js';
import { swaggerMiddleware } from './src/config/swagger.js';
import authRoutes from './src/routes/auth.js';
import { ensureSchema } from './src/config/db.js';

dotenv.config();
const app = express();

/* Seguridad & parseo */
app.use(helmet());
app.use(corsOptions);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.LOG_LEVEL || 'dev'));

/* Swagger UI */
app.use('/docs', ...swaggerMiddleware);

/* Rutas públicas de Auth */
app.use('/api/v1/auth', authRoutes);

/* 404 */
app.use((_req, res) => res.status(404).json({ error: 'NotFound', message: 'Recurso no encontrado' }));

/* Go! */
const PORT = process.env.PORT || 4000;

const start = async () => {
	try {
		await ensureSchema();
	} catch (e) {
		console.error('Error preparando esquema de DB:', e);
	}
	app.listen(PORT, () => console.log(`🚀 API en http://localhost:${PORT} (docs en /docs)`));
};

start();
