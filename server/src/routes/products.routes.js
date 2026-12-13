import { Router } from 'express';
import mongoose from 'mongoose';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();

async function ownedBusiness(req, id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Business not found.');
  const business = await Business.findById(id);
  if (!business) throw new ApiError(404, 'Business not found.');
  if (!business.owner.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage your own products.');
  }
  return business;
}

async function ownedProduct(req, id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Item not found.');
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Item not found.');
  const business = await Business.findById(product.business);
  if (!business || !business.owner.equals(req.user._id)) {
    throw new ApiError(403, 'You can only manage your own products.');
  }
  return product;
}

function readInput(body, existing) {
  const data = {};
  const has = (key) => body[key] !== undefined;

  if (has('name') || !existing) {
    const name = String(body.name || '').trim();
    if (name.length < 2) throw new ApiError(400, 'Enter a product or service name.');
    data.name = name;
  }
  if (has('description')) data.description = String(body.description).trim();
  if (has('price') || !existing) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) throw new ApiError(400, 'Enter a valid price.');
    data.price = Math.round(price * 100) / 100;
  }
  if (has('unit')) data.unit = String(body.unit).trim() || 'per item';
  if (has('kind')) {
    const kind = String(body.kind);
    if (!['product', 'service'].includes(kind)) throw new ApiError(400, 'Choose product or service.');
    data.kind = kind;
  }
  if (has('imageUrl')) data.imageUrl = String(body.imageUrl).trim();
  if (has('durationMins')) data.durationMins = Math.max(0, Number(body.durationMins) || 0);
  if (has('active')) data.active = Boolean(body.active);

  return data;
}

router.get(
  '/businesses/:businessId/products',
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.businessId)) {
      throw new ApiError(404, 'Business not found.');
    }
    const business = await Business.findById(req.params.businessId);
    if (!business) throw new ApiError(404, 'Business not found.');

    const isOwner = Boolean(req.user && business.owner.equals(req.user._id));
    const filter = { business: business._id };
    if (!isOwner) filter.active = true;

    const products = await Product.find(filter).sort({ kind: 1, createdAt: 1 });
    res.json({ items: products.map((item) => item.toPublic()) });
  })
);

router.post(
  '/businesses/:businessId/products',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await ownedBusiness(req, req.params.businessId);
    const data = readInput(req.body || {}, null);
    const product = await Product.create({ ...data, business: business._id });
    res.status(201).json({ product: product.toPublic() });
  })
);

router.put(
  '/products/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await ownedProduct(req, req.params.id);
    const data = readInput(req.body || {}, product);
    Object.assign(product, data);
    await product.save();
    res.json({ product: product.toPublic() });
  })
);

router.delete(
  '/products/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const product = await ownedProduct(req, req.params.id);
    await product.deleteOne();
    res.json({ ok: true, id: req.params.id });
  })
);

export default router;
