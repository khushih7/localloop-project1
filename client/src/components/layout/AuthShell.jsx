import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';

export default function AuthShell({ eyebrow, heading, bullets, title, subtitle, children, footer, icon = 'store' }) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden overflow-hidden rounded-3xl bg-navy-900 p-9 text-white lg:block">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-leaf-500/25 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-leaf-200">
              <Icon name="leaf" size={14} />
              {eyebrow}
            </span>
            <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              {heading}
            </h2>
            <ul className="mt-7 space-y-4">
              {bullets.map((bullet) => (
                <li key={bullet.title} className="flex gap-3">
                  <span className="mt-0.5 rounded-xl bg-white/10 p-2 text-leaf-300">
                    <Icon name={bullet.icon || icon} size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{bullet.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-navy-300">{bullet.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-leaf-300">
                Demo accounts
              </p>
              <p className="mt-2 text-xs leading-relaxed text-navy-200">
                Customer: <span className="font-semibold text-white">customer@localloop.test</span>
                <br />
                Vendor: <span className="font-semibold text-white">vendor@localloop.test</span>
                <br />
                Password: <span className="font-semibold text-white">demo1234</span>
              </p>
            </div>
          </div>
        </aside>

        <div className="mx-auto w-full max-w-xl">
          <div className="card p-6 sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-navy-500">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          {footer ? <div className="mt-5 text-center text-sm text-navy-500">{footer}</div> : null}
          <p className="mt-4 text-center text-xs text-navy-400">
            <Link to="/" className="font-medium hover:text-navy-700">
              ← Back to LocalLoop home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
