import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/http.js';

const getSecret = () => process.env.JWT_SECRET || 'localloop-dev-secret-change-in-production';

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, getSecret(), { expiresIn: '7d' });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

async function resolveUser(req) {
  const token = readToken(req);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getSecret());
    return await User.findById(payload.sub);
  } catch {
    return null;
  }
}

export async function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return next(new ApiError(401, 'Please sign in to continue.'));
  const user = await resolveUser(req);
  if (!user) return next(new ApiError(401, 'Your session has expired. Please sign in again.'));
  req.user = user;
  return next();
}

export async function optionalAuth(req, res, next) {
  const user = await resolveUser(req);
  if (user) req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Please sign in to continue.'));
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'This area is only available for ' + roles.join('/') + ' accounts.'));
    }
    return next();
  };
}
