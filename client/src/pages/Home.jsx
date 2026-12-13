import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, queryString } from '../lib/api';
import { CATEGORIES, categoryImage, categoryStyle } from '../lib/theme';
import { formatNumber } from '../lib/format';
import Icon from '../components/ui/Icon';
import BusinessCard from '../components/business/BusinessCard';
import { BusinessCover, BusinessLogo } from '../components/business/BusinessArt';
import { useToast } from '../context/ToastContext';

const FEATURES = [
  {
    icon: 'store',
    title: 'A digital storefront',
    text: 'Every vendor gets a shareable shop page with products, prices, photos and opening hours.',
  },
  {
    icon: 'qr',
    title: 'QR code for your counter',
    text: 'Print a QR code that opens your storefront. Customers scan once and they are in your shop.',
  },
  {
    icon: 'trendingUp',
    title: 'Growth insights',
    text: 'See profile views, enquiries and appointment requests in a simple dashboard built for shopkeepers.',
  },
  {
    icon: 'mapPin',
    title: 'Smart local discovery',
    text: 'Customers find you by name, category or neighbourhood — no ads, no commission, no middlemen.',
  },
  {
    icon: 'calendar',
    title: 'Service booking',
    text: 'Salons, tailors and repair shops can accept appointment requests without a phone call.',
  },
  {
    icon: 'tag',
    title: 'Offer management',
    text: 'Publish a festival discount or weekday special in seconds and it appears on your storefront.',
  },
];

const CUSTOMER_STEPS = [
  { icon: 'search', title: 'Search nearby', text: 'Look up a shop by name, category or area.' },
  { icon: 'store', title: 'Explore the storefront', text: 'Browse products, prices and running offers.' },
  { icon: 'message', title: 'Enquire or book', text: 'Message the vendor or request an appointment.' },
];

const VENDOR_STEPS = [
  { icon: 'user', title: 'Register your business', text: 'Add your shop details in under two minutes.' },
  { icon: 'box', title: 'Add products & offers', text: 'List what you sell, with prices and photos.' },
  { icon: 'trendingUp', title: 'Grow with insights', text: 'Track views, enquiries and bookings from one dashboard.' },
];

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="section-eyebrow">{eyebrow}</p> : null}
        <h2 className="section-title">{title}</h2>
        {description ? <p className="mt-2 max-w-xl text-navy-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [locations, setLocations] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ q: '', location: '' });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [categoryData, featuredData, locationData] = await Promise.all([
          api.get('/businesses/categories'),
          api.get('/businesses?featured=true&limit=3'),
          api.get('/businesses/locations'),
        ]);
        if (!active) return;
        setCategories(categoryData.categories);
        setTotal(categoryData.total);
        setFeatured(featuredData.items);
        setLocations(locationData.locations);
      } catch (error) {
        if (active) toast.error(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(`/explore${queryString({ q: search.q, location: search.location })}`);
  };

  const spotlight = featured[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-leaf-500/25 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-leaf-400/15 blur-3xl" />

        <div className="container-page relative grid gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-leaf-200">
              <Icon name="leaf" size={14} />
              One platform. Every local business.
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Discover Local.
              <br />
              Support Local.{' '}
              <span className="bg-gradient-to-r from-leaf-300 to-leaf-500 bg-clip-text text-transparent">
                Grow Local.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg">
              LocalLoop gives neighbourhood shops, salons, kitchens and repair services a proper
              digital home — and helps customers nearby find them.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-7 rounded-2xl bg-white p-2 shadow-lift sm:flex sm:items-center sm:gap-1"
            >
              <div className="flex flex-1 items-center gap-2 px-3 py-2">
                <Icon name="search" size={18} className="shrink-0 text-navy-400" />
                <input
                  value={search.q}
                  onChange={(event) => setSearch((current) => ({ ...current, q: event.target.value }))}
                  placeholder="Search shops, salons, services…"
                  className="w-full bg-transparent text-sm text-navy-900 placeholder:text-navy-400 focus:outline-none"
                  aria-label="Search businesses"
                />
              </div>
              <div className="flex items-center gap-2 border-t border-navy-100 px-3 py-2 sm:w-48 sm:border-l sm:border-t-0">
                <Icon name="mapPin" size={18} className="shrink-0 text-navy-400" />
                <select
                  value={search.location}
                  onChange={(event) =>
                    setSearch((current) => ({ ...current, location: event.target.value }))
                  }
                  className="w-full bg-transparent text-sm text-navy-800 focus:outline-none"
                  aria-label="Filter by area"
                >
                  <option value="">Anywhere nearby</option>
                  {locations.map((item) => (
                    <option key={item.city} value={item.city}>
                      {item.city}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary btn-md mt-2 w-full sm:mt-0 sm:w-auto">
                <Icon name="search" size={16} />
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                Popular
              </span>
              {['Grocery', 'Food', 'Salon', 'Repair'].map((category) => (
                <Link
                  key={category}
                  to={`/explore?category=${encodeURIComponent(category)}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-navy-100 transition hover:border-leaf-400/60 hover:bg-leaf-500/15 hover:text-white"
                >
                  {category}
                </Link>
              ))}
            </div>

            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {[
                { label: 'Local businesses', value: loading ? '—' : formatNumber(total) },
                { label: 'Categories', value: String(CATEGORIES.length) },
                { label: 'Neighbourhoods', value: loading ? '—' : String(locations.length) },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs font-medium uppercase tracking-wider text-navy-400">
                    {stat.label}
                  </dt>
                  <dd className="mt-0.5 text-2xl font-extrabold text-white">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Storefront preview built from real featured data */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            {spotlight ? (
              <>
                <div className="animate-float rounded-3xl border border-white/10 bg-white p-3 shadow-lift">
                  <div className="overflow-hidden rounded-2xl">
                    <BusinessCover business={spotlight} className="h-40">
                      <span className="badge absolute left-4 top-4 bg-white/90 text-navy-800">
                        {spotlight.category}
                      </span>
                      <span className="badge absolute bottom-4 left-4 bg-leaf-500 text-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        Featured today
                      </span>
                    </BusinessCover>
                  </div>
                  <div className="px-3 pb-3 pt-4">
                    <div className="flex items-center gap-3">
                      <BusinessLogo business={spotlight} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-navy-900">{spotlight.name}</p>
                        <p className="flex items-center gap-1 truncate text-xs text-navy-500">
                          <Icon name="mapPin" size={12} />
                          {spotlight.address.area}, {spotlight.address.city}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm text-navy-500">
                      {spotlight.tagline || spotlight.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-navy-50 px-3 py-2.5">
                      <span className="text-xs font-semibold text-navy-500">
                        {spotlight.productCount} items · {spotlight.offerCount} offers
                      </span>
                      <Link
                        to={`/business/${spotlight.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-leaf-700"
                      >
                        Visit shop
                        <Icon name="arrowRight" size={13} />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-4 top-1/2 hidden animate-float rounded-2xl border border-white/10 bg-white p-3 shadow-lift sm:block [animation-delay:1.2s]">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl bg-leaf-50 p-2 text-leaf-600">
                      <Icon name="qr" size={18} />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-navy-900">QR storefront</p>
                      <p className="text-[11px] text-navy-500">Scan to open</p>
                    </div>
                  </div>
                </div>

                {featured[1] ? (
                  <div className="absolute -bottom-6 -right-2 hidden w-56 animate-float rounded-2xl border border-white/10 bg-white p-3 shadow-lift sm:block [animation-delay:2s]">
                    <div className="flex items-center gap-2.5">
                      <BusinessLogo business={featured[1]} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-navy-900">{featured[1].name}</p>
                        <p className="truncate text-[11px] text-navy-500">{featured[1].category}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-leaf-700">
                      <Icon name="calendar" size={12} />
                      {featured[1].bookable ? 'Appointments open' : 'Open for enquiries'}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
                <div className="skeleton h-40 w-full opacity-20" />
                <div className="mt-4 space-y-3">
                  <div className="skeleton h-4 w-2/3 opacity-20" />
                  <div className="skeleton h-3 w-full opacity-20" />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <SectionHeading
          eyebrow="Popular categories"
          title="What is around the corner?"
          description="From the vegetable shop you visit every week to the tailor who knows your measurements."
          action={
            <Link to="/explore" className="btn-outline btn-md">
              Browse all
              <Icon name="arrowRight" size={16} />
            </Link>
          }
        />

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const style = categoryStyle(category);
            const count = categories.find((item) => item.name === category)?.count ?? 0;
            return (
              <Link
                key={category}
                to={`/explore?category=${encodeURIComponent(category)}`}
                className="group relative block overflow-hidden rounded-2xl border border-navy-100 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <img
                  src={categoryImage(category)}
                  alt=""
                  className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent" />
                <span className="absolute right-3 top-3 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                  {count} {count === 1 ? 'shop' : 'shops'}
                </span>
                <div className="absolute inset-x-4 bottom-3.5">
                  <div className="flex items-center gap-1.5">
                    <Icon name={style.icon} size={15} className="text-leaf-300" />
                    <p className="text-sm font-bold text-white">{category}</p>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-white/70">{style.blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured businesses */}
      <section className="bg-white/70 py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="Featured locally"
            title="Neighbourhood favourites"
            description="Hand-picked businesses with a storefront you can browse right now."
            action={
              <Link to="/explore" className="btn-outline btn-md">
                Explore Businesses
                <Icon name="arrowRight" size={16} />
              </Link>
            }
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="card overflow-hidden">
                    <div className="skeleton h-36 rounded-none" />
                    <div className="space-y-3 p-5">
                      <div className="skeleton h-4 w-2/3" />
                      <div className="skeleton h-3 w-full" />
                      <div className="skeleton h-9 w-32 rounded-full" />
                    </div>
                  </div>
                ))
              : featured.map((business) => <BusinessCard key={business.id} business={business} />)}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:hidden">
            <Link to="/explore" className="btn-outline btn-md">
              Explore Businesses
            </Link>
            <Link to="/register-business" className="btn-primary btn-md">
              Register Your Business
            </Link>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="container-page py-16">
        <SectionHeading
          eyebrow="Why LocalLoop"
          title="Everything a local business needs online"
          description="No delivery logistics, no commissions. Just the tools to be found, contacted and booked."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="inline-flex rounded-xl bg-leaf-50 p-2.5 text-leaf-600 transition group-hover:bg-leaf-500 group-hover:text-white">
                <Icon name={feature.icon} size={20} />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy-900">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white/70 py-16">
        <div className="container-page">
          <SectionHeading eyebrow="How it works" title="Simple for customers. Simple for shopkeepers." />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {[
              { title: 'For customers', steps: CUSTOMER_STEPS, accent: 'text-leaf-600', to: '/explore', cta: 'Find a business' },
              { title: 'For vendors', steps: VENDOR_STEPS, accent: 'text-navy-700', to: '/register-business', cta: 'List your business' },
            ].map((group) => (
              <div key={group.title} className="card p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-navy-900">{group.title}</h3>
                  <Link to={group.to} className={`inline-flex items-center gap-1 text-sm font-bold ${group.accent}`}>
                    {group.cta}
                    <Icon name="arrowRight" size={15} />
                  </Link>
                </div>
                <ol className="mt-6 space-y-5">
                  {group.steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                        <Icon name={step.icon} size={18} />
                        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-leaf-500 text-[10px] font-bold text-white">
                          {index + 1}
                        </span>
                      </span>
                      <div>
                        <p className="text-sm font-bold text-navy-900">{step.title}</p>
                        <p className="mt-0.5 text-sm text-navy-500">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-12">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-leaf-500/25 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-300">
                Own a local business?
              </p>
              <h2 className="mt-2 max-w-xl text-2xl font-extrabold text-white sm:text-3xl">
                Put your shop on the map — it takes two minutes.
              </h2>
              <p className="mt-2 max-w-lg text-sm text-navy-200">
                Create your storefront, add your products, publish an offer and share your QR code.
                Free for local businesses.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link to="/register-business" className="btn-primary btn-lg">
                Register Your Business
                <Icon name="arrowRight" size={17} />
              </Link>
              <Link
                to="/explore"
                className="btn btn-lg border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                Explore Businesses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
