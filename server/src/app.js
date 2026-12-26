import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import announcementRoutes from './routes/announcementRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import driveRoutes from './routes/driveRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import sampleDataRoutes from './routes/sampleDataRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import tpoRoutes from './routes/tpoRoutes.js';

const app = express();

app.set('trust proxy', env.trustProxy);
app.use(helmet());
app.use(cors({ origin: env.clientUrls }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/tpos', tpoRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/sample-data', sampleDataRoutes);

// On the live site, one server gives out both the API and the built website
// (client/dist). In development the folder is not used: Vite serves the pages.
const website = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (env.isProduction && existsSync(website)) {
  app.use(express.static(website));
  // React Router handles page addresses, so send index.html for all of them
  app.get(/^\/(?!api(\/|$)|assets\/)/, (req, res) => res.sendFile('index.html', { root: website }));
}

app.use(notFound);
app.use(errorHandler);

export default app;
