import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { formatAppointmentDate, formatDateTime, timeAgo } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/ui/Icon';
import { EmptyState, PageLoader, StatusBadge } from '../../components/ui/Feedback';
import { AreaChart, BarList, StatCard, StatusDonut } from '../../components/dashboard/Charts';

const ENQUIRY_STATUSES = ['new', 'read', 'replied', 'closed'];
const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

export default function VendorOverview() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/vendor/dashboard');
      setData(response);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = () => {
    load().then(() => toast.success('Insights refreshed.'));
  };

  if (loading) return <PageLoader label="Crunching your numbers…" />;

  if (error) {
    return (
      <EmptyState
        icon="alert"
        title="Could not load your insights"
        description={error}
        action={
          <button type="button" onClick={load} className="btn-primary btn-md">
            Try again
          </button>
        }
      />
    );
  }

  if (!data) return null;

  const { totals, series, enquiryStatus, appointmentStatus, recentEnquiries, recentAppointments, offers } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Business overview</h2>
          <p className="mt-1 text-sm text-navy-500">
            A live look at how customers are finding and contacting you.
          </p>
        </div>
        <button type="button" onClick={refresh} className="btn-outline btn-sm">
          <Icon name="refresh" size={14} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Profile views"
          value={totals.profileViews}
          icon="eye"
          tone="navy"
          hint="All-time storefront visits"
        />
        <StatCard
          label="Total enquiries"
          value={totals.totalEnquiries}
          icon="message"
          tone="leaf"
          hint={`${totals.newEnquiries} new to reply`}
        />
        <StatCard
          label="Appointment requests"
          value={totals.totalAppointments}
          icon="calendar"
          tone="amber"
          hint={`${totals.pendingAppointments} awaiting confirmation`}
        />
        <StatCard
          label="Products & services"
          value={totals.products + totals.services}
          icon="box"
          tone="sky"
          hint={`${totals.products} products · ${totals.services} services`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="card p-5">
          <AreaChart data={series} valueKey="views" label="Storefront views" />
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-navy-100 pt-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                Saved by customers
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-navy-900">{totals.savedBy}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                Active offers
              </p>
              <p className="mt-0.5 text-lg font-extrabold text-navy-900">{totals.activeOffers}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <BarList
            title="Enquiries by status"
            counts={enquiryStatus}
            labels={ENQUIRY_STATUSES}
            colors={['#0ea5e9', '#f59e0b', '#1fa25f', '#64748b']}
          />
          <StatusDonut
            title="Appointment requests"
            counts={appointmentStatus}
            labels={APPOINTMENT_STATUSES}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Recent enquiries</h3>
            <Link
              to="/vendor/enquiries"
              className="inline-flex items-center gap-1 text-xs font-bold text-leaf-700 hover:text-leaf-800"
            >
              Manage all
              <Icon name="arrowRight" size={13} />
            </Link>
          </div>

          {recentEnquiries.length ? (
            <ul className="mt-3 divide-y divide-navy-100">
              {recentEnquiries.map((enquiry) => (
                <li key={enquiry.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900">{enquiry.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-navy-500">
                        {enquiry.message}
                      </p>
                    </div>
                    <StatusBadge status={enquiry.status} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-navy-400">
                    {timeAgo(enquiry.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-xl bg-navy-50 p-4 text-sm text-navy-500">
              No enquiries yet. Share your storefront link or QR code to get your first one.
            </p>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Appointment requests</h3>
            <Link
              to="/vendor/appointments"
              className="inline-flex items-center gap-1 text-xs font-bold text-leaf-700 hover:text-leaf-800"
            >
              Manage all
              <Icon name="arrowRight" size={13} />
            </Link>
          </div>

          {recentAppointments.length ? (
            <ul className="mt-3 divide-y divide-navy-100">
              {recentAppointments.map((appointment) => (
                <li key={appointment.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900">{appointment.customerName}</p>
                    <p className="mt-0.5 truncate text-xs text-navy-500">{appointment.serviceName}</p>
                    <p className="mt-1 text-[11px] font-medium text-navy-400">
                      {formatAppointmentDate(appointment.date)} · {appointment.time}
                    </p>
                  </div>
                  <StatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-xl bg-navy-50 p-4 text-sm text-navy-500">
              No appointment requests yet.{' '}
              {data.business.bookable
                ? 'Customers can book from your storefront.'
                : 'Enable appointments in your business profile to start accepting bookings.'}
            </p>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-navy-900">Your latest offers</h3>
          <Link
            to="/vendor/offers"
            className="inline-flex items-center gap-1 text-xs font-bold text-leaf-700 hover:text-leaf-800"
          >
            Manage offers
            <Icon name="arrowRight" size={13} />
          </Link>
        </div>
        {offers.length ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">{offer.title}</p>
                  <p className="text-xs text-amber-700">{offer.discountLabel || 'Special offer'}</p>
                </div>
                <span
                  className={`badge shrink-0 ${
                    offer.active ? 'bg-leaf-100 text-leaf-700' : 'bg-navy-100 text-navy-500'
                  }`}
                >
                  {offer.active ? 'Live' : 'Paused'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-50 px-4 py-3">
            <p className="text-sm text-navy-500">No offers running right now.</p>
            <Link to="/vendor/offers" className="btn-outline btn-sm bg-white">
              <Icon name="plus" size={14} />
              Create an offer
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { to: '/vendor/products', icon: 'plus', title: 'Add a product', text: 'List something new with a price and photo.' },
          { to: '/vendor/profile', icon: 'store', title: 'Update your profile', text: 'Keep hours and contact details accurate.' },
          { to: `/business/${data.business.slug}`, icon: 'qr', title: 'Get your QR code', text: 'Print it for your counter and share the link.' },
        ].map((action) => (
          <Link
            key={action.title}
            to={action.to}
            className="group card flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="rounded-xl bg-leaf-50 p-2 text-leaf-600">
              <Icon name={action.icon} size={17} />
            </span>
            <div>
              <p className="text-sm font-bold text-navy-900">{action.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-navy-500">{action.text}</p>
            </div>
          </Link>
        ))}
      </div>

      <p className="text-center text-xs text-navy-400">
        Last updated {formatDateTime(new Date())}
      </p>
    </div>
  );
}
