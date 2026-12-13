import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { formatAppointmentDate, formatDateTime, todayISO } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BusinessCard from '../components/business/BusinessCard';
import Icon from '../components/ui/Icon';
import Field from '../components/ui/Field';
import { EmptyState, PageLoader, StatusBadge, Spinner } from '../components/ui/Feedback';
import { initials } from '../lib/theme';

const TABS = [
  { key: 'saved', label: 'Saved businesses', icon: 'heart' },
  { key: 'enquiries', label: 'My enquiries', icon: 'message' },
  { key: 'appointments', label: 'My appointments', icon: 'calendar' },
  { key: 'profile', label: 'Profile', icon: 'user' },
];

export default function Account() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((item) => item.key === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'saved';

  const [favorites, setFavorites] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [favoriteData, enquiryData, appointmentData] = await Promise.all([
        api.get('/favorites'),
        api.get('/enquiries'),
        api.get('/appointments'),
      ]);
      setFavorites(favoriteData.items);
      setEnquiries(enquiryData.items);
      setAppointments(appointmentData.items);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setProfile((current) => ({
      ...current,
      name: user?.name || '',
      phone: user?.phone || '',
    }));
  }, [user]);

  const upcoming = useMemo(
    () =>
      appointments.filter(
        (item) => ['pending', 'confirmed'].includes(item.status) && item.date >= todayISO()
      ),
    [appointments]
  );

  const openTab = (key) => {
    const next = new URLSearchParams(searchParams);
    if (key === 'saved') next.delete('tab');
    else next.set('tab', key);
    setSearchParams(next);
  };

  const cancelAppointment = async (id) => {
    setCancellingId(id);
    try {
      await api.patch(`/appointments/${id}`, { status: 'cancelled' });
      setAppointments((current) =>
        current.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item))
      );
      toast.success('Appointment cancelled.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCancellingId(null);
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    const next = {};
    if (profile.name.trim().length < 2) next.name = 'Enter your full name.';
    if (profile.newPassword && profile.newPassword.length < 6) {
      next.newPassword = 'New password needs at least 6 characters.';
    }
    if (profile.newPassword && !profile.currentPassword) {
      next.currentPassword = 'Enter your current password.';
    }
    setProfileErrors(next);
    if (Object.keys(next).length) return;

    setSavingProfile(true);
    try {
      const payload = { name: profile.name.trim(), phone: profile.phone.trim() };
      if (profile.newPassword) {
        payload.currentPassword = profile.currentPassword;
        payload.newPassword = profile.newPassword;
      }
      await api.put('/auth/me', payload);
      await refresh();
      setProfile((current) => ({ ...current, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated.');
    } catch (error) {
      setProfileErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="card overflow-hidden">
        <div className="relative overflow-hidden bg-navy-900 px-6 py-7 text-white">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-leaf-500/25 blur-2xl" />
          <div className="relative flex flex-wrap items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-lg font-extrabold ring-2 ring-white/20">
              {initials(user?.name)}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-extrabold">{user?.name}</h1>
              <p className="truncate text-sm text-navy-300">{user?.email}</p>
            </div>
            <div className="flex gap-2">
              <span className="rounded-xl bg-white/10 px-3 py-2 text-center">
                <span className="block text-lg font-extrabold">{favorites.length}</span>
                <span className="text-[10px] uppercase tracking-wider text-navy-300">Saved</span>
              </span>
              <span className="rounded-xl bg-white/10 px-3 py-2 text-center">
                <span className="block text-lg font-extrabold">{upcoming.length}</span>
                <span className="text-[10px] uppercase tracking-wider text-navy-300">Upcoming</span>
              </span>
              <span className="rounded-xl bg-white/10 px-3 py-2 text-center">
                <span className="block text-lg font-extrabold">{enquiries.length}</span>
                <span className="text-[10px] uppercase tracking-wider text-navy-300">Enquiries</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-navy-100 px-3 py-2 no-scrollbar">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => openTab(item.key)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === item.key
                  ? 'bg-navy-900 text-white'
                  : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
              }`}
            >
              <Icon name={item.icon} size={15} />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading && tab !== 'profile' ? (
          <PageLoader label="Loading your account…" />
        ) : tab === 'saved' ? (
          favorites.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="heart"
              title="No saved businesses yet"
              description="Tap “Save business” on any storefront and it will appear here."
              action={
                <Link to="/explore" className="btn-primary btn-md">
                  Explore businesses
                </Link>
              }
            />
          )
        ) : tab === 'enquiries' ? (
          enquiries.length ? (
            <div className="space-y-3">
              {enquiries.map((enquiry) => (
                <article key={enquiry.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                        To {enquiry.business?.name || 'vendor'}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-navy-700">{enquiry.message}</p>
                    </div>
                    <StatusBadge status={enquiry.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-navy-100 pt-3 text-xs text-navy-400">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="clock" size={13} />
                      {formatDateTime(enquiry.createdAt)}
                    </span>
                    {enquiry.business?.slug ? (
                      <Link
                        to={`/business/${enquiry.business.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-leaf-700 hover:text-leaf-800"
                      >
                        View storefront
                        <Icon name="arrowRight" size={13} />
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="message"
              title="You have not sent any enquiries"
              description="Find a business and use the Contact Vendor button to ask a question."
              action={
                <Link to="/explore" className="btn-primary btn-md">
                  Find a business
                </Link>
              }
            />
          )
        ) : tab === 'appointments' ? (
          appointments.length ? (
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <article key={appointment.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                        {appointment.business?.name || 'Business'}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-navy-900">
                        {appointment.serviceName}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-navy-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="calendar" size={14} className="text-navy-400" />
                          {formatAppointmentDate(appointment.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="clock" size={14} className="text-navy-400" />
                          {appointment.time}
                        </span>
                      </div>
                      {appointment.notes ? (
                        <p className="mt-2 text-xs text-navy-500">Note: {appointment.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={appointment.status} />
                      {['pending', 'confirmed'].includes(appointment.status) ? (
                        <button
                          type="button"
                          onClick={() => cancelAppointment(appointment.id)}
                          disabled={cancellingId === appointment.id}
                          className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                        >
                          {cancellingId === appointment.id ? <Spinner size={14} /> : null}
                          Cancel
                        </button>
                      ) : null}
                    </div>
                  </div>
                  {appointment.business?.slug ? (
                    <Link
                      to={`/business/${appointment.business.slug}`}
                      className="mt-3 inline-flex items-center gap-1 border-t border-navy-100 pt-3 text-xs font-semibold text-leaf-700 hover:text-leaf-800"
                    >
                      View storefront
                      <Icon name="arrowRight" size={13} />
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="calendar"
              title="No appointment requests yet"
              description="Browse salons, repair shops and tailors that accept appointments on LocalLoop."
              action={
                <Link to="/explore?category=Salon" className="btn-primary btn-md">
                  Browse services
                </Link>
              }
            />
          )
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={saveProfile} className="card p-6" noValidate>
              <h2 className="text-lg font-bold text-navy-900">Your details</h2>
              <p className="mt-1 text-sm text-navy-500">
                Used to prefill enquiries and appointment requests.
              </p>

              {profileErrors.form ? (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                  <p>{profileErrors.form}</p>
                </div>
              ) : null}

              <div className="mt-5 space-y-4">
                <Field label="Full name" htmlFor="profile-name" error={profileErrors.name} required>
                  <input
                    id="profile-name"
                    className={`input ${profileErrors.name ? 'input-error' : ''}`}
                    value={profile.name}
                    onChange={(event) => {
                      setProfile((current) => ({ ...current, name: event.target.value }));
                      setProfileErrors((current) => ({ ...current, name: undefined }));
                    }}
                  />
                </Field>
                <Field label="Email address" htmlFor="profile-email" hint="Email cannot be changed.">
                  <input id="profile-email" className="input bg-navy-50" value={user?.email || ''} readOnly />
                </Field>
                <Field label="Phone" htmlFor="profile-phone">
                  <input
                    id="profile-phone"
                    className="input"
                    value={profile.phone}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, phone: event.target.value }))
                    }
                    placeholder="+91 98765 43210"
                  />
                </Field>
              </div>

              <h3 className="mt-6 text-sm font-bold text-navy-900">Change password</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Current password"
                  htmlFor="profile-current"
                  error={profileErrors.currentPassword}
                >
                  <input
                    id="profile-current"
                    type="password"
                    className={`input ${profileErrors.currentPassword ? 'input-error' : ''}`}
                    value={profile.currentPassword}
                    onChange={(event) => {
                      setProfile((current) => ({ ...current, currentPassword: event.target.value }));
                      setProfileErrors((current) => ({ ...current, currentPassword: undefined }));
                    }}
                    autoComplete="current-password"
                  />
                </Field>
                <Field
                  label="New password"
                  htmlFor="profile-new"
                  error={profileErrors.newPassword}
                  hint="Leave blank to keep your current password."
                >
                  <input
                    id="profile-new"
                    type="password"
                    className={`input ${profileErrors.newPassword ? 'input-error' : ''}`}
                    value={profile.newPassword}
                    onChange={(event) => {
                      setProfile((current) => ({ ...current, newPassword: event.target.value }));
                      setProfileErrors((current) => ({ ...current, newPassword: undefined }));
                    }}
                    autoComplete="new-password"
                  />
                </Field>
              </div>

              <button type="submit" className="btn-primary btn-md mt-5" disabled={savingProfile}>
                {savingProfile ? <Spinner size={16} /> : <Icon name="check" size={16} />}
                {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </form>

            <div className="space-y-4">
              <div className="card p-6">
                <h2 className="text-lg font-bold text-navy-900">Account type</h2>
                <p className="mt-1 text-sm text-navy-500">
                  You are signed in as a <span className="font-semibold capitalize">{user?.role}</span>.
                </p>
                <div className="mt-4 rounded-xl bg-navy-50 p-4">
                  <p className="text-sm font-semibold text-navy-900">Own a local business?</p>
                  <p className="mt-1 text-xs leading-relaxed text-navy-500">
                    A vendor account is separate so your dashboard and storefront stay organised.
                    Register your business with a different email.
                  </p>
                  <Link to="/register-business" className="btn-outline btn-sm mt-3">
                    <Icon name="store" size={14} />
                    Register a business
                  </Link>
                </div>
              </div>

              <div className="card p-6">
                <h2 className="text-lg font-bold text-navy-900">Need help?</h2>
                <p className="mt-1 text-sm text-navy-500">
                  Something not working, or a vendor not responding? Let us know.
                </p>
                <Link to="/contact" className="btn-outline btn-sm mt-4">
                  <Icon name="mail" size={14} />
                  Contact support
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
