import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../lib/theme';
import Icon from '../ui/Icon';

const NAV_LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function LogoMark({ size = 40 }) {
  return (
    <span
      className="relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-leaf-400 via-leaf-500 to-leaf-700 shadow-sm"
      style={{ height: size, width: size }}
      aria-hidden="true"
    >
      <svg
        width={size * 0.56}
        height={size * 0.56}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21Z" />
        <circle cx="12" cy="10.5" r="2.2" />
      </svg>
    </span>
  );
}

function MenuLink({ to, icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-navy-700 transition hover:bg-navy-50 hover:text-navy-900"
      role="menuitem"
    >
      <Icon name={icon} size={16} className="text-navy-400" />
      {label}
    </Link>
  );
}

export default function Navbar() {
  const { user, business, isVendor, isCustomer, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const dashboardPath = isVendor ? '/vendor' : '/account';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-leaf-50 text-leaf-700' : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/80 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[72px]">
        <Link to="/" className="flex items-center gap-2.5" aria-label="LocalLoop home">
          <LogoMark />
          <span className="text-xl font-extrabold tracking-tight text-navy-900">
            Local<span className="text-leaf-600">Loop</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
          {isVendor ? (
            <NavLink to="/vendor" className={navClass}>
              Dashboard
            </NavLink>
          ) : null}
          {isCustomer ? (
            <NavLink to="/favorites" className={navClass}>
              Saved
            </NavLink>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register-business" className="btn-primary btn-sm">
                List your business
              </Link>
            </>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-navy-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-navy-800 transition hover:border-leaf-300"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="max-w-[8rem] truncate">{user.name.split(' ')[0]}</span>
                <Icon
                  name="chevronDown"
                  size={16}
                  className={`text-navy-400 transition ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {menuOpen ? (
                <div
                  className="absolute right-0 mt-2 w-64 animate-pop overflow-hidden rounded-2xl border border-navy-100 bg-white p-1.5 shadow-lift"
                  role="menu"
                >
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-navy-900">{user.name}</p>
                    <p className="truncate text-xs text-navy-400">{user.email}</p>
                    <span className="badge mt-2 bg-leaf-50 capitalize text-leaf-700">{user.role}</span>
                  </div>
                  <div className="my-1 h-px bg-navy-100" />
                  <MenuLink
                    to={dashboardPath}
                    icon="dashboard"
                    label={isVendor ? 'Vendor dashboard' : 'My account'}
                  />
                  {isVendor ? (
                    <>
                      <MenuLink to="/vendor/products" icon="box" label="Products & services" />
                      <MenuLink to="/vendor/enquiries" icon="message" label="Enquiries" />
                      {business?.slug ? (
                        <MenuLink
                          to={`/business/${business.slug}`}
                          icon="store"
                          label="View storefront"
                        />
                      ) : null}
                    </>
                  ) : (
                    <>
                      <MenuLink to="/favorites" icon="heart" label="Saved businesses" />
                      <MenuLink to="/account?tab=enquiries" icon="message" label="My enquiries" />
                    </>
                  )}
                  <div className="my-1 h-px bg-navy-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                    role="menuitem"
                  >
                    <Icon name="logout" size={16} />
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-xl p-2 text-navy-700 transition hover:bg-navy-100 md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <Icon name={mobileOpen ? 'close' : 'menu'} size={22} />
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-navy-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={navClass}>
                {link.label}
              </NavLink>
            ))}
            {isVendor ? (
              <NavLink to="/vendor" className={navClass}>
                Dashboard
              </NavLink>
            ) : null}
            {isCustomer ? (
              <NavLink to="/favorites" className={navClass}>
                Saved businesses
              </NavLink>
            ) : null}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-navy-100 pt-4">
            {!user ? (
              <>
                <Link to="/register-business" className="btn-primary btn-md w-full">
                  Register your business
                </Link>
                <Link to="/register" className="btn-outline btn-md w-full">
                  Create a customer account
                </Link>
                <Link to="/login" className="btn btn-ghost btn-md w-full">
                  Log in
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-navy-50 px-3 py-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">{user.name}</p>
                    <p className="truncate text-xs capitalize text-navy-500">{user.role} account</p>
                  </div>
                </div>
                <Link to={dashboardPath} className="btn-outline btn-md w-full">
                  {isVendor ? 'Vendor dashboard' : 'My account'}
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-ghost btn-md w-full text-red-600">
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

export { LogoMark };
