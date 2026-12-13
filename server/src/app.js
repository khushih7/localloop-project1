import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import authRoutes from './routes/auth.routes.js';
import businessRoutes from './routes/businesses.routes.js';
import productRoutes from './routes/products.routes.js';
import offerRoutes from './routes/offers.routes.js';
import engagementRoutes from './routes/engagement.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import uploadRoutes from './routes/uploads.routes.js';
import { uploadsDir } from './middleware/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'LocalLoop API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api', productRoutes);
app.use('/api', offerRoutes);
app.use('/api', engagementRoutes);
app.use('/api/vendor', dashboardRoutes);
app.use('/api/uploads', uploadRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

// Serve the built React app when it exists (production / single-command demo).
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large. Maximum size is 4 MB.' : err.message;
    return res.status(400).json({ message });
  }

  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0]?.message || 'Please check the details you entered.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier supplied.';
  } else if (err.code === 11000) {
    status = 409;
    message = 'That record already exists.';
  }

  if (status >= 500) console.error('[api error]', err);
  return res.status(status).json({ message, details: err.details });
});

export default app;
