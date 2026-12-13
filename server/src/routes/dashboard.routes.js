import { Router } from 'express';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { Offer } from '../models/Offer.js';
import { Enquiry } from '../models/Enquiry.js';
import { Appointment } from '../models/Appointment.js';
import { Favorite } from '../models/Favorite.js';
import { ViewEvent } from '../models/ViewEvent.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();
const DAYS = 14;

const dayKey = (date) => date.toISOString().slice(0, 10);

async function dailyCounts(Model, match) {
  const rows = await Model.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
        count: { $sum: 1 },
      },
    },
  ]);
  return new Map(rows.map((row) => [row._id, row.count]));
}

async function statusCounts(Model, match) {
  const rows = await Model.aggregate([
    { $match: match },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  return rows.reduce((acc, row) => ({ ...acc, [row._id]: row.count }), {});
}

router.get(
  '/dashboard',
  requireAuth,
  requireRole('vendor'),
  asyncHandler(async (req, res) => {
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) throw new ApiError(404, 'Create your business profile to see insights.');

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (DAYS - 1));

    const match = { business: business._id, createdAt: { $gte: start } };

    const [
      viewMap,
      enquiryMap,
      appointmentMap,
      enquiryStatus,
      appointmentStatus,
      totalEnquiries,
      newEnquiries,
      totalAppointments,
      pendingAppointments,
      productRows,
      activeOffers,
      savedBy,
      recentEnquiries,
      recentAppointments,
      offers,
    ] = await Promise.all([
      dailyCounts(ViewEvent, match),
      dailyCounts(Enquiry, match),
      dailyCounts(Appointment, match),
      statusCounts(Enquiry, { business: business._id }),
      statusCounts(Appointment, { business: business._id }),
      Enquiry.countDocuments({ business: business._id }),
      Enquiry.countDocuments({ business: business._id, status: 'new' }),
      Appointment.countDocuments({ business: business._id }),
      Appointment.countDocuments({ business: business._id, status: 'pending' }),
      Product.aggregate([
        { $match: { business: business._id } },
        { $group: { _id: { kind: '$kind', active: '$active' }, count: { $sum: 1 } } },
      ]),
      Offer.countDocuments({ business: business._id, active: true }),
      Favorite.countDocuments({ business: business._id }),
      Enquiry.find({ business: business._id }).sort({ createdAt: -1 }).limit(5),
      Appointment.find({ business: business._id }).sort({ createdAt: -1 }).limit(5),
      Offer.find({ business: business._id }).sort({ createdAt: -1 }).limit(5),
    ]);

    const series = [];
    for (let index = DAYS - 1; index >= 0; index -= 1) {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - index);
      const key = dayKey(date);
      series.push({
        date: key,
        views: viewMap.get(key) || 0,
        enquiries: enquiryMap.get(key) || 0,
        appointments: appointmentMap.get(key) || 0,
      });
    }

    let products = 0;
    let services = 0;
    let inactiveProducts = 0;
    productRows.forEach((row) => {
      if (row._id.kind === 'service') services += row.count;
      else products += row.count;
      if (!row._id.active) inactiveProducts += row.count;
    });

    res.json({
      business: business.toPublic(),
      totals: {
        profileViews: business.views,
        totalEnquiries,
        newEnquiries,
        totalAppointments,
        pendingAppointments,
        products,
        services,
        inactiveProducts,
        activeOffers,
        savedBy,
      },
      series,
      enquiryStatus,
      appointmentStatus,
      recentEnquiries: recentEnquiries.map((item) => item.toPublic()),
      recentAppointments: recentAppointments.map((item) => item.toPublic()),
      offers: offers.map((item) => item.toPublic()),
    });
  })
);

export default router;
