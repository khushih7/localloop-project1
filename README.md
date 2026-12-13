# LocalLoop — One Platform. Every Local Business.

LocalLoop is a full-stack platform that gives independent local businesses a digital
storefront, and helps nearby customers discover, contact and book them. It is **not** a
quick-commerce or delivery app: there is no delivery tracking and no commission on sales.

Built with **React + Tailwind CSS**, **Node.js + Express**, **MongoDB (Mongoose)** and **JWT**
authentication with role-based access.

---

## Quick start

```bash
npm install            # root helper (concurrently)
npm --prefix server install
npm --prefix client install

npm run seed           # optional: load the sample businesses
npm run dev            # API on :5000, React app on :5173
```

Open <http://localhost:5173>.

> **MongoDB setup:** if `MONGODB_URI` is not set, the API starts an embedded MongoDB
> (`mongodb-memory-server`) with an on-disk data directory at `server/.data/mongodb`, so the app
> runs with zero external services. To use your own database (local `mongod` or Atlas), copy
> `server/.env.example` to `server/.env` and set `MONGODB_URI`.
>
> Sample data is loaded automatically the first time the database is empty. Set
> `SEED_ON_START=false` to skip that.

### Production build (single server)

```bash
npm run build          # builds the React app into client/dist
npm start              # Express serves the API and the built app on :5000
```

Open <http://localhost:5000>.

---

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@localloop.test` | `demo1234` |
| Vendor (Green Basket Grocers) | `vendor@localloop.test` | `demo1234` |
| Vendor (Glow Studio Salon) | `sneha@localloop.test` | `demo1234` |

The login page has one-click buttons to fill either demo account. All twelve sample businesses
have their own vendor account (`ravi@`, `meera@`, `arjun@` … `@localloop.test`, same password).

---

## What is included

**Customers**
- Register / log in, browse and search by name, category or neighbourhood.
- Category filters for Grocery, Clothing, Electronics, Food, Salon, Repair, Stationery and
  Other Services, plus location and sort filters and pagination.
- Storefront pages with products, services, prices, photos, offers and business details.
- Send an enquiry, request an appointment (for bookable businesses), save favourites.
- A personal account area with saved shops, sent enquiries, appointment status and profile editing
  (including password change).

**Vendors**
- Register a business and get a storefront immediately (name, category, address, contact details,
  description, logo/cover uploads).
- Add, edit, hide and delete products and services with prices, units, durations and image upload.
- Create, edit, pause and delete offers with discount labels, promo codes and end dates.
- Manage enquiries (new → read → replied → closed, reply by email, delete).
- Confirm, complete or cancel appointment requests.
- Dashboard with profile views, enquiries, appointment requests, saved counts, a 14-day activity
  chart, status breakdowns and recent activity.
- QR code for the storefront (download as PNG or copy the link), also shown to customers.

**Platform**
- JWT auth with `customer` / `vendor` roles enforced on both the API and the routes in the UI.
- Server-side validation on every write, plus client-side form validation.
- Real image uploads (Multer, 4 MB limit, images only) served from `/uploads`.
- MongoDB collections: users, businesses, products, offers, enquiries, appointments, favourites,
  view events and contact messages.

## Project structure

```
server/
  src/
    config/db.js          MongoDB connection (external URI or embedded instance)
    models/               Mongoose schemas
    middleware/           auth (JWT + roles), upload (Multer)
    routes/               auth, businesses, products, offers, engagement, dashboard, uploads
    seed/                 sample data + seeding script
    app.js, index.js
  uploads/                uploaded images (created at runtime)
client/
  src/
    components/           layout, business, dashboard and UI components
    context/              Auth and Toast providers
    lib/                  API client, formatting, category theme
    pages/                Home, Explore, Storefront, auth, account, vendor dashboard
```

## API overview

| Method | Endpoint | Notes |
| --- | --- | --- |
| POST | `/api/auth/register` | Customer or vendor (vendor also creates the business) |
| POST | `/api/auth/login` | Returns JWT + user (+ business for vendors) |
| GET/PUT | `/api/auth/me` | Profile read/update, optional password change |
| GET | `/api/businesses` | `q`, `category`, `location`, `sort`, `page`, `limit` |
| GET | `/api/businesses/categories`, `/locations`, `/mine` | Discovery helpers |
| GET | `/api/businesses/:slug` | Storefront (records a view for non-owners) |
| PUT | `/api/businesses/:id` | Owner only |
| GET/POST | `/api/businesses/:id/products` | Public read, owner write |
| PUT/DELETE | `/api/products/:id` | Owner only |
| GET/POST | `/api/businesses/:id/offers` | Public read, owner write |
| PUT/DELETE | `/api/offers/:id` | Owner only |
| POST | `/api/businesses/:id/enquiries` | Public enquiry form |
| GET | `/api/enquiries` | Role scoped |
| PATCH/DELETE | `/api/enquiries/:id` | Vendor only |
| POST | `/api/businesses/:id/appointments` | Bookable businesses only |
| GET | `/api/appointments` | Role scoped |
| PATCH | `/api/appointments/:id` | Vendor updates status, customer can cancel |
| GET/POST/DELETE | `/api/favorites`, `/api/businesses/:id/favorite` | Saved businesses |
| GET | `/api/vendor/dashboard` | Totals, 14-day series, status counts, recent activity |
| POST | `/api/uploads/image` | Multipart image upload |
| POST | `/api/contact` | Contact form |

## Notes for a hackathon demo

1. `npm run dev`, open the home page, search "salon" and open Glow Studio Salon.
2. Send an enquiry and request an appointment as a guest or the demo customer.
3. Log in as `vendor@localloop.test` and watch the enquiry/appointment appear in the dashboard.
4. Add a product, publish an offer, edit the profile, and download the storefront QR code.
5. Log in as `customer@localloop.test` to see saved businesses and appointment status.
