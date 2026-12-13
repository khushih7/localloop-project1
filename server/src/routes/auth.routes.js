import { Router } from 'express';
import { User } from '../models/User.js';
import { Business, CATEGORIES } from '../models/Business.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { slugify } from '../utils/slugify.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function uniqueSlug(name) {
  const base = slugify(name) || 'business';
  let candidate = base;
  let counter = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Business.exists({ slug: candidate })) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = body.role === 'vendor' ? 'vendor' : 'customer';
    const phone = String(body.phone || '').trim();

    if (name.length < 2) throw new ApiError(400, 'Please enter your full name.');
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
    if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters.');
    if (phone && phone.replace(/\D/g, '').length < 7) throw new ApiError(400, 'Please enter a valid contact number.');

    if (await User.exists({ email })) {
      throw new ApiError(409, 'An account with this email already exists. Try signing in instead.');
    }

    let businessData = null;
    if (role === 'vendor') {
      const businessName = String(body.businessName || '').trim();
      const category = String(body.category || '').trim();
      const description = String(body.description || '').trim();
      const addressLine = String(body.addressLine || '').trim();
      const city = String(body.city || '').trim();
      const area = String(body.area || '').trim();
      const pincode = String(body.pincode || '').trim();
      const contactPhone = String(body.contactPhone || phone || '').trim();
      const openingHours = String(body.openingHours || '').trim();

      if (businessName.length < 2) throw new ApiError(400, 'Please enter your business name.');
      if (!CATEGORIES.includes(category)) throw new ApiError(400, 'Please choose a valid business category.');
      if (description.length < 20) {
        throw new ApiError(400, 'Tell customers about your business in at least 20 characters.');
      }
      if (addressLine.length < 3) throw new ApiError(400, 'Please enter your street address.');
      if (city.length < 2) throw new ApiError(400, 'Please enter your city.');
      if (contactPhone.replace(/\D/g, '').length < 7) {
        throw new ApiError(400, 'Please enter a valid business contact number.');
      }

      businessData = {
        name: businessName,
        category,
        description,
        address: { line1: addressLine, area, city, pincode },
        phone: contactPhone,
        email,
        tags: [],
        ...(openingHours ? { openingHours } : {}),
      };
    }

    const user = await User.create({ name, email, password, role, phone });

    let business = null;
    if (businessData) {
      business = await Business.create({
        owner: user._id,
        slug: await uniqueSlug(businessData.name),
        ...businessData,
      });
    }

    res.status(201).json({
      token: signToken(user),
      user: user.toPublic(),
      business: business ? business.toPublic() : null,
    });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
    if (!password) throw new ApiError(400, 'Please enter your password.');

    const user = await User.findOne({ email }).select('+password');
    if (!user) throw new ApiError(401, 'No account found with this email.');

    const ok = await user.comparePassword(password);
    if (!ok) throw new ApiError(401, 'Incorrect password. Please try again.');

    const business = user.role === 'vendor' ? await Business.findOne({ owner: user._id }) : null;

    res.json({
      token: signToken(user),
      user: user.toPublic(),
      business: business ? business.toPublic() : null,
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business =
      req.user.role === 'vendor' ? await Business.findOne({ owner: req.user._id }) : null;
    res.json({ user: req.user.toPublic(), business: business ? business.toPublic() : null });
  })
);

router.put(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, phone, currentPassword, newPassword } = req.body || {};

    if (name !== undefined) {
      const clean = String(name).trim();
      if (clean.length < 2) throw new ApiError(400, 'Please enter your full name.');
      req.user.name = clean;
    }
    if (phone !== undefined) req.user.phone = String(phone).trim();

    if (newPassword) {
      if (String(newPassword).length < 6) {
        throw new ApiError(400, 'New password must be at least 6 characters.');
      }
      const userWithPassword = await User.findById(req.user._id).select('+password');
      const ok = await userWithPassword.comparePassword(String(currentPassword || ''));
      if (!ok) throw new ApiError(400, 'Your current password is incorrect.');
      req.user.password = String(newPassword);
    }

    await req.user.save();
    res.json({ user: req.user.toPublic() });
  })
);

export default router;
