import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { ApiError } from '../utils/http.js';

const router = Router();

router.post('/image', requireAuth, upload.single('image'), (req, res, next) => {
  if (!req.file) return next(new ApiError(400, 'Please choose an image to upload.'));
  return res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

export default router;
