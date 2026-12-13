import { Router } from 'express';
import mongoose from 'mongoose';
import { Business } from '../models/Business.js';
import { Enquiry } from '../models/Enquiry.js';
import { Appointment } from '../models/Appointment.js';
import { Favorite } from '../models/Favorite.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ENQUIRY_STATUSES = ['new', 'read', 'replied', 'closed'];
const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

async function findBusiness(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Business not found.');
  const business = await Business.findById(id);
  if (!business) throw new ApiError(404, 'Business not found.');
  return business;
}

async function vendorBusinessIds(user) {
  return Business.find({ owner: user._id }).distinct('_id');
}

/* ------------------------------- Enquiries ------------------------------- */

router.post(
  '/businesses/:businessId/enquiries',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const business = await findBusiness(req.params.businessId);
    const body = req.body || {};
    const name = String(body.name ?? req.user?.name ?? '').trim();
    const email = String(body.email ?? req.user?.email ?? '').trim().toLowerCase();
    const phone = String(body.phone ?? req.user?.phone ?? '').trim();
    const message = String(body.message ?? '').trim();

    if (name.length < 2) throw new ApiError(400, 'Please enter your name.');
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
    if (phone && phone.replace(/\D/g, '').length < 7) {
      throw new ApiError(400, 'Please enter a valid phone number.');
    }
    if (message.length < 10) throw new ApiError(400, 'Please add a few more details (at least 10 characters).');

    const enquiry = await Enquiry.create({
      business: business._id,
      user: req.user?._id ?? null,
      name,
      email,
      phone,
      message,
    });

    res.status(201).json({
      enquiry: enquiry.toPublic(),
      message: `Your enquiry has been sent to ${business.name}.`,
    });
  })
);

router.get(
  '/enquiries',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter =
      req.user.role === 'vendor'
        ? { business: { $in: await vendorBusinessIds(req.user) } }
        : { user: req.user._id };

    const items = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(200).populate('business', 'name slug');
    res.json({
      items: items.map((item) => ({
        ...item.toPublic(),
        business: item.business
          ? { id: item.business._id.toString(), name: item.business.name, slug: item.business.slug }
          : null,
      })),
    });
  })
);

router.patch(
  '/enquiries/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Enquiry not found.');
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) throw new ApiError(404, 'Enquiry not found.');

    const business = await Business.findById(enquiry.business);
    if (!business || !business.owner.equals(req.user._id)) {
      throw new ApiError(403, 'You can only manage enquiries for your own business.');
    }

    const status = String(req.body?.status || '');
    if (!ENQUIRY_STATUSES.includes(status)) throw new ApiError(400, 'Unknown enquiry status.');
    enquiry.status = status;
    await enquiry.save();
    res.json({ enquiry: enquiry.toPublic() });
  })
);

router.delete(
  '/enquiries/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Enquiry not found.');
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) throw new ApiError(404, 'Enquiry not found.');
    const business = await Business.findById(enquiry.business);
    if (!business || !business.owner.equals(req.user._id)) {
      throw new ApiError(403, 'You can only manage enquiries for your own business.');
    }
    await enquiry.deleteOne();
    res.json({ ok: true, id: req.params.id });
  })
);

/* ------------------------------ Appointments ----------------------------- */

router.post(
  '/businesses/:businessId/appointments',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const business = await findBusiness(req.params.businessId);
    if (!business.bookable) {
      throw new ApiError(400, 'This business does not take appointment requests.');
    }

    const body = req.body || {};
    const customerName = String(body.customerName ?? req.user?.name ?? '').trim();
    const email = String(body.email ?? req.user?.email ?? '').trim().toLowerCase();
    const phone = String(body.phone ?? req.user?.phone ?? '').trim();
    const serviceName = String(body.serviceName ?? '').trim();
    const date = String(body.date ?? '').trim();
    const time = String(body.time ?? '').trim();
    const notes = String(body.notes ?? '').trim();

    if (customerName.length < 2) throw new ApiError(400, 'Please enter your name.');
    if (phone.replace(/\D/g, '').length < 7) throw new ApiError(400, 'Please enter a valid phone number.');
    if (email && !EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
    if (!serviceName) throw new ApiError(400, 'Please choose a service.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ApiError(400, 'Please choose a valid date.');
    if (date < new Date().toISOString().slice(0, 10)) {
      throw new ApiError(400, 'Please choose today or a future date.');
    }
    if (!time) throw new ApiError(400, 'Please choose a time slot.');

    const appointment = await Appointment.create({
      business: business._id,
      user: req.user?._id ?? null,
      customerName,
      email,
      phone,
      serviceName,
      date,
      time,
      notes,
    });

    res.status(201).json({
      appointment: appointment.toPublic(),
      message: `Appointment request sent to ${business.name}. They will confirm shortly.`,
    });
  })
);

router.get(
  '/appointments',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter =
      req.user.role === 'vendor'
        ? { business: { $in: await vendorBusinessIds(req.user) } }
        : { user: req.user._id };

    const items = await Appointment.find(filter)
      .sort({ date: 1, createdAt: -1 })
      .limit(200)
      .populate('business', 'name slug');
    res.json({
      items: items.map((item) => ({
        ...item.toPublic(),
        business: item.business
          ? { id: item.business._id.toString(), name: item.business.name, slug: item.business.slug }
          : null,
      })),
    });
  })
);

router.patch(
  '/appointments/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Appointment not found.');
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) throw new ApiError(404, 'Appointment not found.');

    const status = String(req.body?.status || '');
    if (!APPOINTMENT_STATUSES.includes(status)) throw new ApiError(400, 'Unknown appointment status.');

    if (req.user.role === 'vendor') {
      const business = await Business.findById(appointment.business);
      if (!business || !business.owner.equals(req.user._id)) {
        throw new ApiError(403, 'You can only manage appointments for your own business.');
      }
    } else {
      const owns = appointment.user && appointment.user.equals(req.user._id);
      if (!owns) throw new ApiError(403, 'You can only manage your own appointments.');
      if (status !== 'cancelled') throw new ApiError(403, 'You can only cancel your appointment.');
    }

    appointment.status = status;
    await appointment.save();
    res.json({ appointment: appointment.toPublic() });
  })
);

/* -------------------------------- Favorites ------------------------------ */

router.get(
  '/favorites',
  requireAuth,
  asyncHandler(async (req, res) => {
    const favorites = await Favorite.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('business');
    const items = favorites
      .filter((favorite) => favorite.business)
      .map((favorite) => ({ ...favorite.business.toPublic(), isFavorite: true }));
    res.json({ items });
  })
);

router.post(
  '/businesses/:businessId/favorite',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await findBusiness(req.params.businessId);
    const existing = await Favorite.findOne({ user: req.user._id, business: business._id });

    if (existing) {
      await existing.deleteOne();
    } else {
      await Favorite.create({ user: req.user._id, business: business._id });
    }

    const savedBy = await Favorite.countDocuments({ business: business._id });
    res.json({
      favorited: !existing,
      savedBy,
      message: existing ? `Removed ${business.name} from saved businesses.` : `Saved ${business.name}.`,
    });
  })
);

router.delete(
  '/favorites/:businessId',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.businessId)) throw new ApiError(404, 'Business not found.');
    await Favorite.deleteOne({ user: req.user._id, business: req.params.businessId });
    res.json({ ok: true });
  })
);

/* --------------------------------- Contact ------------------------------- */

router.post(
  '/contact',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const subject = String(body.subject || 'General enquiry').trim();
    const message = String(body.message || '').trim();

    if (name.length < 2) throw new ApiError(400, 'Please enter your name.');
    if (!EMAIL_RE.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
    if (message.length < 10) throw new ApiError(400, 'Please tell us a little more (10+ characters).');

    await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: "Thanks for reaching out. We'll reply within one working day." });
  })
);

export default router;
