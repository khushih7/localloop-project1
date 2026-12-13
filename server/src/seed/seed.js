import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { Offer } from '../models/Offer.js';
import { Enquiry } from '../models/Enquiry.js';
import { Appointment } from '../models/Appointment.js';
import { Favorite } from '../models/Favorite.js';
import { ViewEvent } from '../models/ViewEvent.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { slugify } from '../utils/slugify.js';
import { SAMPLE_BUSINESSES } from './data.js';

export const DEMO_PASSWORD = 'demo1234';

/* Deterministic pseudo-random generator so every seed run looks the same. */
let rngState = 20260101;
const random = () => {
  rngState = (rngState * 1103515245 + 12345) % 2147483648;
  return rngState / 2147483648;
};
const intBetween = (min, max) => min + Math.floor(random() * (max - min + 1));
const pick = (list) => list[Math.floor(random() * list.length)];

const CUSTOMER_NAMES = [
  'Priya Nair',
  'Rahul Verma',
  'Aisha Siddiqui',
  'Karthik Reddy',
  'Divya Menon',
  'Sanjay Patil',
  'Neha Gupta',
  'Tarun Jain',
];

const emailFor = (name) => `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`;

const enquiryTemplates = [
  (item) => `Hi! Is ${item} available this week? I would like to pick it up on Saturday.`,
  () => 'What are your opening hours on Sunday? I would like to visit the store.',
  (item) => `Could you share your best price for ${item}? I need about ten for a small office order.`,
  () => 'Do you take orders over phone and hold them for a day? Please let me know.',
  (item) => `I saw ${item} on your storefront. Can I pay online and collect it in store?`,
  () => 'Do you have parking nearby? I am planning to visit tomorrow evening.',
];

const appointmentNotes = [
  'Please call before confirming the slot.',
  'First visit — happy to take your recommendation.',
  'I may be 10 minutes late, hope that is alright.',
  'Could you confirm on WhatsApp as well?',
  '',
];

const daysFromNow = (offset, hour = 11) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, intBetween(0, 55), 0, 0);
  return date;
};

export async function seedDatabase({ force = false } = {}) {
  const existing = await Business.countDocuments();
  if (existing > 0 && !force) {
    console.log('[seed] data already present, skipping');
    return { skipped: true };
  }

  await Promise.all(
    [User, Business, Product, Offer, Enquiry, Appointment, Favorite, ViewEvent, ContactMessage].map(
      (model) => model.deleteMany({})
    )
  );

  const customer = await User.create({
    name: 'Priya Nair',
    email: 'customer@localloop.test',
    password: DEMO_PASSWORD,
    role: 'customer',
    phone: '+91 98860 12345',
  });

  const otherCustomers = [];
  for (const name of CUSTOMER_NAMES.slice(1)) {
    // eslint-disable-next-line no-await-in-loop
    otherCustomers.push(
      await User.create({
        name,
        email: emailFor(name),
        password: DEMO_PASSWORD,
        role: 'customer',
        phone: `+91 9${intBetween(1000000, 9999999)}`,
      })
    );
  }

  const businesses = [];

  for (const [index, entry] of SAMPLE_BUSINESSES.entries()) {
    const owner = await User.create({
      name: entry.owner.name,
      email: entry.owner.email,
      password: DEMO_PASSWORD,
      role: 'vendor',
      phone: entry.owner.phone,
    });

    const business = await Business.create({
      owner: owner._id,
      slug: slugify(entry.business.name),
      ...entry.business,
      email: entry.business.email || owner.email,
    });

    const products = await Product.insertMany(
      entry.products.map((product) => ({
        business: business._id,
        kind: product.kind || 'product',
        name: product.name,
        description: product.description,
        price: product.price,
        unit: product.unit,
        durationMins: product.durationMins || 0,
        imageUrl: product.imageUrl || '',
        active: true,
      }))
    );

    await Offer.insertMany(
      entry.offers.map((offer) => ({
        business: business._id,
        title: offer.title,
        description: offer.description,
        discountLabel: offer.discountLabel,
        code: offer.code || '',
        validUntil: daysFromNow(offer.daysValid, 23),
        active: true,
      }))
    );

    businesses.push({ business, owner, entry, products, index });
  }

  // Enquiries, appointments and view history for realistic dashboards.
  for (const { business, entry, products, index } of businesses) {
    const enquiryCount = intBetween(3, 6);
    for (let i = 0; i < enquiryCount; i += 1) {
      const customerUser = pick([customer, ...otherCustomers]);
      const template = pick(enquiryTemplates);
      const item = pick(products).name;
      // eslint-disable-next-line no-await-in-loop
      await Enquiry.create({
        business: business._id,
        user: customerUser._id,
        name: customerUser.name,
        email: customerUser.email,
        phone: customerUser.phone || '',
        message: template(item),
        status: pick(['new', 'new', 'new', 'read', 'replied', 'closed']),
        createdAt: daysFromNow(-intBetween(0, 18), intBetween(9, 20)),
      });
    }

    if (business.bookable) {
      const services = products.filter((product) => product.kind === 'service');
      const appointmentCount = intBetween(2, 4);
      for (let i = 0; i < appointmentCount; i += 1) {
        const customerUser = pick([customer, ...otherCustomers]);
        const service = services.length ? pick(services) : products[0];
        const offset = intBetween(-6, 8);
        // eslint-disable-next-line no-await-in-loop
        await Appointment.create({
          business: business._id,
          user: customerUser._id,
          customerName: customerUser.name,
          email: customerUser.email,
          phone: customerUser.phone || '+91 90000 00000',
          serviceName: service.name,
          date: daysFromNow(offset).toISOString().slice(0, 10),
          time: pick(['10:00 AM', '11:30 AM', '1:00 PM', '4:30 PM', '6:00 PM']),
          notes: pick(appointmentNotes),
          status:
            offset < 0
              ? pick(['completed', 'completed', 'cancelled'])
              : pick(['pending', 'pending', 'confirmed']),
          createdAt: daysFromNow(offset - intBetween(1, 4), intBetween(9, 19)),
        });
      }
    }

    // Views spread over the last 14 days with a gentle upward trend.
    const events = [];
    for (let day = 13; day >= 0; day -= 1) {
      const base = 3 + (13 - day) / 3 + (index % 3);
      const count = Math.round(base + random() * 6);
      for (let n = 0; n < count; n += 1) {
        events.push({ business: business._id, createdAt: daysFromNow(-day, intBetween(8, 22)) });
      }
    }
    await ViewEvent.insertMany(events);
    const baseline = intBetween(45, 160);
    business.views = baseline + events.length;
    await business.save();
  }

  const savedBusinesses = [businesses[0], businesses[4], businesses[9]];
  await Favorite.insertMany(
    savedBusinesses.map(({ business }) => ({ user: customer._id, business: business._id }))
  );

  await ContactMessage.insertMany([
    {
      name: 'Anand Krishnan',
      email: 'anand@example.com',
      subject: 'Want to list my bakery',
      message:
        'I run a small bakery in Basavanagudi and would like to list it on LocalLoop. How long does verification take?',
    },
    {
      name: 'Ritika Sharma',
      email: 'ritika@example.com',
      subject: 'Partnership idea',
      message:
        'We organise neighbourhood markets and would love to feature LocalLoop vendors at our next event.',
    },
  ]);

  const summary = {
    users: await User.countDocuments(),
    businesses: await Business.countDocuments(),
    products: await Product.countDocuments(),
    offers: await Offer.countDocuments(),
    enquiries: await Enquiry.countDocuments(),
    appointments: await Appointment.countDocuments(),
    views: await ViewEvent.countDocuments(),
  };
  console.log('[seed] LocalLoop sample data ready:', summary);
  return summary;
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await connectDB();
  await seedDatabase({ force: true });
  await mongoose.connection.close();
  await disconnectDB();
  process.exit(0);
}
