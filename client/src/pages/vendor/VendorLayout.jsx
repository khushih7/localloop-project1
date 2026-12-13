import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/ui/Icon';
import { BusinessLogo } from '../../components/business/BusinessArt';

const LINKS = [
  { to: '/vendor', label: 'Overview', icon: 'dashboard', end: true },
  { to: '/vendor/products', label: 'Products & services', icon: 'box' },
  { to: '/vendor/offers', label: 'Offers', icon: 'tag' },
  { to: '/vendor/enquiries', label: 'Enquiries', icon: 'message' },
  { to: '/vendor/appointments', label: 'Appointments', icon: 'calendar' },
  { to: '/vendor/profile', label: 'Business profile', icon: 'store' },
];

export default function VendorLayout() {
  const { user, business } = useAuth();

  return (
    <div className="container-page py-8">
      <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-6 text-white sm:px-8">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute -right-8 -top-10 h-44 w-44 rounded-full bg-leaf-500/25 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-4">
          {business ? (
            <BusinessLogo business={business} size="md" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-2 ring-white/20">
              <Icon name="store" size={22} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-leaf-300">
              Vendor dashboard
            </p>
            <h1 className="truncate text-2xl font-extrabold">{business?.name || user?.name}</h1>
            <p className="truncate text-xs text-navy-300">
              {business ? `${business.category} · ${business.address.area || business.address.city}` : 'Set up your business profile'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {business?.slug ? (
              <Link
                to={`/business/${business.slug}`}
                className="btn btn-sm border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <Icon name="external" size={14} />
                View storefront
              </Link>
            ) : null}
            <Link to="/vendor/products" className="btn-primary btn-sm">
              <Icon name="plus" size={14} />
              Add item
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside>
          <nav className="flex gap-1.5 overflow-x-auto rounded-2xl border border-navy-100 bg-white p-2 no-scrollbar lg:sticky lg:top-24 lg:flex-col lg:overflow-visible">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-leaf-50 text-leaf-700'
                      : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
                  }`
                }
              >
                <Icon name={link.icon} size={16} />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 hidden rounded-2xl border border-navy-100 bg-white p-4 lg:block">
            <p className="text-xs font-bold text-navy-900">Tip for shopkeepers</p>
            <p className="mt-1 text-xs leading-relaxed text-navy-500">
              Keep prices and opening hours up to date — customers see them on your storefront
              instantly.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
