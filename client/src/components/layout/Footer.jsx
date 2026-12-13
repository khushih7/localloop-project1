import { Link } from 'react-router-dom';
import { LogoMark } from './Navbar';
import Icon from '../ui/Icon';

const CATEGORY_LINKS = ['Grocery', 'Food', 'Salon', 'Repair', 'Stationery'];

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy-950 text-navy-300">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark size={36} />
            <span className="text-lg font-extrabold tracking-tight text-white">
              Local<span className="text-leaf-400">Loop</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-400">
            One platform for every local business. Give your shop a digital storefront, share
            offers and stay connected with the customers right around the corner.
          </p>
          <a
            href="mailto:hello@localloop.app"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-leaf-300 hover:text-leaf-200"
          >
            <Icon name="mail" size={16} />
            hello@localloop.app
          </a>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/explore" className="transition hover:text-white">
                All businesses
              </Link>
            </li>
            {CATEGORY_LINKS.map((category) => (
              <li key={category}>
                <Link
                  to={`/explore?category=${encodeURIComponent(category)}`}
                  className="transition hover:text-white"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">For vendors</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/register-business" className="transition hover:text-white">
                Register your business
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-white">
                Vendor sign in
              </Link>
            </li>
            <li>
              <Link to="/vendor" className="transition hover:text-white">
                Vendor dashboard
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition hover:text-white">
                How LocalLoop works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/about" className="transition hover:text-white">
                About us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-white">
                Customer sign up
              </Link>
            </li>
            <li>
              <Link to="/favorites" className="transition hover:text-white">
                Saved businesses
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-navy-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} LocalLoop. Built for local businesses.</p>
          <p>Discover Local. Support Local. Grow Local.</p>
        </div>
      </div>
    </footer>
  );
}
