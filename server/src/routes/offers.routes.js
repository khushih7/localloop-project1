import { Router } from 'express';
import mongoose from 'mongoose';
import { Business } from '../models/Business.js';
import { Offer } from '../models/Offer.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();

async function ownedBusiness(req, id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Business not found.');
  const business = await Business.findById(id);
  if (!business) throw new ApiError(404, 'Business not found.');
  if (!business.owner.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage your own offers.');
  }
  return business;
}

async function ownedOffer(req, id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Offer not found.');
  const offer = await Offer.findById(id);
  if (!offer) throw new ApiError(404, 'Offer not found.');
  const business = await Business.findById(offer.business);
  if (!business || !business.owner.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage your own offers.');
  }
  return offer;
}

function readInput(body, existing) {
  const data = {};
  const has = (key) => body[key] !== undefined;

  if (has('title') || !existing) {
    const title = String(body.title || '').trim();
    if (title.length < 3) throw new ApiError(400, 'Give your offer a title.');
    data.title = title;
  }
  if (has('description')) data.description = String(body.description).trim();
  if (has('discountLabel')) data.discountLabel = String(body.discountLabel).trim();
  if (has('code')) data.code = String(body.code).trim().toUpperCase();
  if (has('validUntil')) {
    if (!body.validUntil) {
      data.validUntil = null;
    } else {
      const parsed = new Date(body.validUntil);
      if (Number.isNaN(parsed.getTime())) throw new ApiError(400, 'Enter a valid end date.');
      data.validUntil = parsed;
    }
  }
  if (has('active')) data.active = Boolean(body.active);

  return data;
}

router.get(
  '/businesses/:businessId/offers',
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.businessId)) {
      throw new ApiError(404, 'Business not found.');
    }
    const business = await Business.findById(req.params.businessId);
    if (!business) throw new ApiError(404, 'Business not found.');

    const isOwner = Boolean(req.user && business.owner.equals(req.user._id));
    const filter = { business: business._id };
    if (!isOwner) {
      filter.active = true;
      filter.$or = [{ validUntil: null }, { validUntil: { $gte: new Date() } }];
    }

    const offers = await Offer.find(filter).sort({ createdAt: -1 });
    res.json({ items: offers.map((item) => item.toPublic()) });
  })
);

router.post(
  '/businesses/:businessId/offers',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await ownedBusiness(req, req.params.businessId);
    const data = readInput(req.body || {}, null);
    const offer = await Offer.create({ ...data, business: business._id });
    res.status(201).json({ offer: offer.toPublic() });
  })
);

router.put(
  '/offers/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const offer = await ownedOffer(req, req.params.id);
    const data = readInput(req.body || {}, offer);
    Object.assign(offer, data);
    await offer.save();
    res.json({ offer: offer.toPublic() });
  })
);

router.delete(
  '/offers/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const offer = await ownedOffer(req, req.params.id);
    await offer.deleteOne();
    res.json({ ok: true, id: req.params.id });
  })
);

export default router;
