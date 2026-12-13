import { Router } from 'express';
import { Business, CATEGORIES } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { Offer } from '../models/Offer.js';
import { Favorite } from '../models/Favorite.js';
import { ViewEvent } from '../models/ViewEvent.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function decorate(businesses) {
  if (!businesses.length) return [];
  const ids = businesses.map((b) => b._id);
  const [productCounts, offerCounts] = await Promise.all([
    Product.aggregate([
      { $match: { business: { $in: ids }, active: true } },
      { $group: { _id: '$business', count: { $sum: 1 } } },
    ]),
    Offer.aggregate([
      { $match: { business: { $in: ids }, active: true } },
      { $group: { _id: '$business', count: { $sum: 1 } } },
    ]),
  ]);
  const productMap = new Map(productCounts.map((row) => [row._id.toString(), row.count]));
  const offerMap = new Map(offerCounts.map((row) => [row._id.toString(), row.count]));
  return businesses.map((business) => ({
    ...business.toPublic(),
    productCount: productMap.get(business._id.toString()) || 0,
    offerCount: offerMap.get(business._id.toString()) || 0,
  }));
}

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const rows = await Business.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const counts = new Map(rows.map((row) => [row._id, row.count]));
    const categories = CATEGORIES.map((name) => ({ name, count: counts.get(name) || 0 }));
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    res.json({ categories, total });
  })
);

router.get(
  '/locations',
  asyncHandler(async (req, res) => {
    const rows = await Business.aggregate([
      { $group: { _id: '$address.city', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]);
    res.json({
      locations: rows.filter((row) => row._id).map((row) => ({ city: row._id, count: row.count })),
    });
  })
);

router.get(
  '/mine',
  requireAuth,
  requireRole('vendor'),
  asyncHandler(async (req, res) => {
    const businesses = await Business.find({ owner: req.user._id }).sort({ createdAt: 1 });
    res.json({ items: await decorate(businesses) });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, location, featured, bookable, sort } = req.query;
    const conditions = [];

    if (q && String(q).trim()) {
      const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
      conditions.push({
        $or: [
          { name: rx },
          { category: rx },
          { description: rx },
          { tags: rx },
          { 'address.area': rx },
          { 'address.city': rx },
          { 'address.pincode': rx },
        ],
      });
    }

    if (category && String(category) !== 'All') {
      if (!CATEGORIES.includes(String(category))) throw new ApiError(400, 'Unknown category filter.');
      conditions.push({ category: String(category) });
    }

    if (location && String(location).trim()) {
      const rx = new RegExp(escapeRegex(String(location).trim()), 'i');
      conditions.push({
        $or: [{ 'address.city': rx }, { 'address.area': rx }, { 'address.pincode': rx }],
      });
    }

    if (String(featured) === 'true') conditions.push({ featured: true });
    if (String(bookable) === 'true') conditions.push({ bookable: true });

    const filter = conditions.length ? { $and: conditions } : {};
    const sortMap = {
      newest: { createdAt: -1 },
      name: { name: 1 },
      popular: { views: -1 },
      featured: { featured: -1, views: -1 },
    };
    const sortBy = sortMap[String(sort)] || sortMap.featured;

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));

    const [items, total] = await Promise.all([
      Business.find(filter)
        .sort(sortBy)
        .skip((page - 1) * limit)
        .limit(limit),
      Business.countDocuments(filter),
    ]);

    res.json({
      items: await decorate(items),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
    });
  })
);

router.get(
  '/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const business = await Business.findOne({ slug: req.params.slug });
    if (!business) throw new ApiError(404, 'We could not find that business.');

    const isOwner = Boolean(req.user && business.owner.equals(req.user._id));

    if (!isOwner) {
      business.views += 1;
      await Promise.all([
        Business.updateOne({ _id: business._id }, { $inc: { views: 1 } }),
        ViewEvent.create({ business: business._id }),
      ]);
    }

    const productFilter = { business: business._id };
    if (!isOwner) productFilter.active = true;
    const offerFilter = { business: business._id };
    if (!isOwner) {
      offerFilter.active = true;
      offerFilter.$or = [{ validUntil: null }, { validUntil: { $gte: new Date() } }];
    }

    const [products, offers, isFavorite, savedBy] = await Promise.all([
      Product.find(productFilter).sort({ kind: 1, createdAt: 1 }),
      Offer.find(offerFilter).sort({ createdAt: -1 }),
      req.user ? Favorite.exists({ user: req.user._id, business: business._id }) : false,
      Favorite.countDocuments({ business: business._id }),
    ]);

    res.json({
      business: { ...business.toPublic(), isFavorite: Boolean(isFavorite), savedBy, isOwner },
      products: products.map((item) => item.toPublic()),
      offers: offers.map((item) => item.toPublic()),
    });
  })
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await Business.findById(req.params.id);
    if (!business) throw new ApiError(404, 'Business not found.');
    if (!business.owner.equals(req.user._id)) {
      throw new ApiError(403, 'You can only edit your own business profile.');
    }

    const body = req.body || {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2) throw new ApiError(400, 'Please enter your business name.');
      business.name = name;
    }
    if (body.category !== undefined) {
      if (!CATEGORIES.includes(String(body.category))) throw new ApiError(400, 'Choose a valid category.');
      business.category = String(body.category);
    }
    if (body.tagline !== undefined) business.tagline = String(body.tagline).trim();
    if (body.description !== undefined) {
      const description = String(body.description).trim();
      if (description.length < 20) {
        throw new ApiError(400, 'Description should be at least 20 characters.');
      }
      business.description = description;
    }
    if (body.logoUrl !== undefined) business.logoUrl = String(body.logoUrl).trim();
    if (body.coverUrl !== undefined) business.coverUrl = String(body.coverUrl).trim();
    if (body.phone !== undefined) {
      const phone = String(body.phone).trim();
      if (phone.replace(/\D/g, '').length < 7) throw new ApiError(400, 'Enter a valid contact number.');
      business.phone = phone;
    }
    if (body.email !== undefined) business.email = String(body.email).trim().toLowerCase();
    if (body.website !== undefined) business.website = String(body.website).trim();
    if (body.openingHours !== undefined) business.openingHours = String(body.openingHours).trim();
    if (body.bookable !== undefined) business.bookable = Boolean(body.bookable);
    if (body.tags !== undefined) {
      const tags = Array.isArray(body.tags) ? body.tags : String(body.tags).split(',');
      business.tags = tags
        .map((tag) => String(tag).trim())
        .filter(Boolean)
        .slice(0, 8);
    }
    if (body.address && typeof body.address === 'object') {
      const address = body.address;
      if (address.line1 !== undefined) {
        const line1 = String(address.line1).trim();
        if (line1.length < 3) throw new ApiError(400, 'Enter your street address.');
        business.address.line1 = line1;
      }
      if (address.area !== undefined) business.address.area = String(address.area).trim();
      if (address.city !== undefined) {
        const city = String(address.city).trim();
        if (city.length < 2) throw new ApiError(400, 'Enter your city.');
        business.address.city = city;
      }
      if (address.pincode !== undefined) business.address.pincode = String(address.pincode).trim();
    }

    await business.save();
    res.json({ business: business.toPublic() });
  })
);

export default router;
