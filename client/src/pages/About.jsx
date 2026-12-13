import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';

const VALUES = [
  {
    icon: 'leaf',
    title: 'Local first',
    text: 'Every feature starts from the shopkeeper’s reality: a counter, a phone and customers who live nearby.',
  },
  {
    icon: 'shield',
    title: 'No commission',
    text: 'LocalLoop is a storefront and a directory. We never sit between you and your customer’s payment.',
  },
  {
    icon: 'users',
    title: 'Built for non-technical owners',
    text: 'Big buttons, plain language and no jargon. If you can use WhatsApp, you can run your storefront.',
  },
  {
    icon: 'sparkles',
    title: 'No delivery logistics',
    text: 'This is not a quick-commerce app. We help customers discover and contact you — the relationship stays yours.',
  },
];

const MILESTONES = [
  { value: '8', label: 'Business categories' },
  { value: '2 min', label: 'To go live' },
  { value: '0%', label: 'Commission on sales' },
  { value: '100%', label: 'Local and independent' },
];

export default function About() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-leaf-500/20 blur-3xl" />
        <div className="container-page relative py-16 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-leaf-200">
            <Icon name="leaf" size={14} />
            About LocalLoop
          </span>
          <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            The high street deserves the same tools as the big marketplaces.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-200 sm:text-lg">
            LocalLoop is a digital platform for small and independent businesses — the grocery
            around the corner, the salon above the bakery, the tailor who has your measurements on
            file. We give each of them a proper online presence, and help nearby customers find
            them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/explore" className="btn-primary btn-lg">
              Explore businesses
              <Icon name="arrowRight" size={17} />
            </Link>
            <Link
              to="/register-business"
              className="btn btn-lg border border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              List your business
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="section-eyebrow">Why we built this</p>
            <h2 className="section-title">Being good at your craft is not enough anymore.</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-navy-600 sm:text-base">
              <p>
                A shop can have the best products on the street and still be invisible online.
                Setting up a website, managing listings and running ads is expensive and confusing
                when you are behind the counter all day.
              </p>
              <p>
                LocalLoop closes that gap with one page per business: products with prices, offers,
                opening hours, an enquiry button and an appointment request. Vendors manage it from
                a dashboard that shows what is actually happening — views, enquiries and bookings.
              </p>
              <p>
                Customers get something simpler too: a way to search by category and neighbourhood,
                save their regulars and message the shop directly. No delivery tracking, no
                middlemen, no commission.
              </p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-navy-400">At a glance</h3>
            <dl className="mt-5 grid grid-cols-2 gap-5">
              {MILESTONES.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs font-medium text-navy-500">{item.label}</dt>
                  <dd className="mt-1 text-2xl font-extrabold text-navy-900">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 rounded-xl bg-leaf-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-leaf-800">
                <Icon name="checkCircle" size={16} />
                Free for local businesses
              </p>
              <p className="mt-1 text-xs leading-relaxed text-leaf-800/80">
                Listing, storefront, QR code and dashboard are included. No card required.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white/70 py-16">
        <div className="container-page">
          <p className="section-eyebrow">What we stand for</p>
          <h2 className="section-title">Principles behind every screen</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {VALUES.map((value) => (
              <div key={value.title} className="card p-6">
                <span className="inline-flex rounded-xl bg-leaf-50 p-2.5 text-leaf-600">
                  <Icon name={value.icon} size={20} />
                </span>
                <h3 className="mt-4 text-base font-bold text-navy-900">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-7">
            <p className="section-eyebrow">For customers</p>
            <h2 className="text-xl font-bold text-navy-900">Find it, message it, book it.</h2>
            <ol className="mt-5 space-y-4 text-sm text-navy-600">
              {[
                'Search by name, category or area — or browse the eight categories.',
                'Open a storefront to see products, prices, photos and live offers.',
                'Send an enquiry or request an appointment slot in a couple of taps.',
                'Save the businesses you love so they are one tap away next time.',
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-700">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Link to="/explore" className="btn-primary btn-md mt-6">
              Start exploring
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>

          <div className="card p-7">
            <p className="section-eyebrow">For vendors</p>
            <h2 className="text-xl font-bold text-navy-900">Your counter, now online.</h2>
            <ol className="mt-5 space-y-4 text-sm text-navy-600">
              {[
                'Register your business with a name, category, address and contact number.',
                'Add products or services with prices, descriptions and photos.',
                'Publish an offer and print the QR code for your counter.',
                'Track views, enquiries and appointment requests from the dashboard.',
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Link to="/register-business" className="btn-dark btn-md mt-6">
              Register your business
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="relative overflow-hidden rounded-3xl border border-leaf-200 bg-leaf-50 p-8 sm:p-10">
          <div className="absolute -right-6 -top-8 text-leaf-200">
            <Icon name="store" size={160} strokeWidth={0.8} />
          </div>
          <div className="relative max-w-2xl">
            <h2 className="text-2xl font-extrabold text-navy-900">Questions? We are a message away.</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-600">
              Whether you want to list a business, report something that looks wrong, or suggest a
              feature that would make your day easier — tell us.
            </p>
            <Link to="/contact" className="btn-primary btn-md mt-5">
              <Icon name="mail" size={16} />
              Contact the team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
