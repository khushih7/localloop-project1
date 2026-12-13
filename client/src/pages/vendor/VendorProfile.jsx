import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { CATEGORIES, categoryStyle } from '../../lib/theme';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Field from '../../components/ui/Field';
import Icon from '../../components/ui/Icon';
import { EmptyState, Spinner } from '../../components/ui/Feedback';
import { BusinessLogo } from '../../components/business/BusinessArt';
import QRCard from '../../components/business/QRCard';

export default function VendorProfile() {
  const { business, user, setBusiness, refresh } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const [account, setAccount] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [accountErrors, setAccountErrors] = useState({});
  const [savingAccount, setSavingAccount] = useState(false);

  useEffect(() => {
    if (!business) return;
    setForm({
      name: business.name || '',
      category: business.category || '',
      tagline: business.tagline || '',
      description: business.description || '',
      logoUrl: business.logoUrl || '',
      coverUrl: business.coverUrl || '',
      phone: business.phone || '',
      email: business.email || '',
      website: business.website || '',
      openingHours: business.openingHours || '',
      bookable: Boolean(business.bookable),
      tags: (business.tags || []).join(', '),
      address: {
        line1: business.address?.line1 || '',
        area: business.address?.area || '',
        city: business.address?.city || '',
        pincode: business.address?.pincode || '',
      },
    });
  }, [business]);

  useEffect(() => {
    setAccount({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  if (!business || !form) {
    return (
      <EmptyState
        icon="store"
        title="Business profile missing"
        description="We could not find a business linked to your account."
        action={
          <Link to="/contact" className="btn-primary btn-md">
            Contact support
          </Link>
        }
      />
    );
  }

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const updateAddress = (key, value) => {
    setForm((current) => ({ ...current, address: { ...current.address, [key]: value } }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const uploadImage = async (event, key) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose a JPG, PNG or WEBP image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image must be smaller than 4 MB.');
      return;
    }
    setUploading(key);
    try {
      const response = await api.upload(file);
      update(key, response.url);
      toast.success('Image uploaded. Save changes to publish it.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading('');
    }
  };

  const saveBusiness = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your business name.';
    if (!CATEGORIES.includes(form.category)) next.category = 'Choose a category.';
    if (form.description.trim().length < 20) next.description = 'Write at least 20 characters.';
    if (form.address.line1.trim().length < 3) next.line1 = 'Enter your street address.';
    if (form.address.city.trim().length < 2) next.city = 'Enter your city.';
    if (form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid contact number.';
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSaving(true);
    try {
      const response = await api.put(`/businesses/${business.id}`, {
        name: form.name.trim(),
        category: form.category,
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        logoUrl: form.logoUrl.trim(),
        coverUrl: form.coverUrl.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        website: form.website.trim(),
        openingHours: form.openingHours.trim(),
        bookable: form.bookable,
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
        address: {
          line1: form.address.line1.trim(),
          area: form.address.area.trim(),
          city: form.address.city.trim(),
          pincode: form.address.pincode.trim(),
        },
      });
      setBusiness(response.business);
      toast.success('Business profile updated.');
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    const next = {};
    if (account.name.trim().length < 2) next.name = 'Enter your name.';
    setAccountErrors(next);
    if (Object.keys(next).length) return;

    setSavingAccount(true);
    try {
      await api.put('/auth/me', { name: account.name.trim(), phone: account.phone.trim() });
      await refresh();
      toast.success('Owner details updated.');
    } catch (error) {
      setAccountErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-navy-900">Business profile</h2>
        <p className="mt-1 text-sm text-navy-500">
          This information appears on your public storefront.
        </p>
      </div>

      <form onSubmit={saveBusiness} className="space-y-5" noValidate>
        {errors.form ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Branding</h3>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <BusinessLogo business={{ ...business, ...form }} size="lg" />
            <div className="flex flex-wrap gap-2">
              <label className="btn-outline btn-sm cursor-pointer">
                {uploading === 'logoUrl' ? <Spinner size={14} /> : <Icon name="upload" size={14} />}
                {uploading === 'logoUrl' ? 'Uploading…' : 'Upload logo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => uploadImage(event, 'logoUrl')}
                  disabled={Boolean(uploading)}
                />
              </label>
              {form.logoUrl ? (
                <button
                  type="button"
                  onClick={() => update('logoUrl', '')}
                  className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                >
                  Remove logo
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Logo URL (optional)" htmlFor="profile-logo-url" hint="Or paste a hosted image link.">
              <input
                id="profile-logo-url"
                className="input"
                value={form.logoUrl}
                onChange={(event) => update('logoUrl', event.target.value)}
                placeholder="/uploads/…"
              />
            </Field>
            <Field label="Cover image URL (optional)" htmlFor="profile-cover-url" hint="Shown behind your shop name.">
              <input
                id="profile-cover-url"
                className="input"
                value={form.coverUrl}
                onChange={(event) => update('coverUrl', event.target.value)}
                placeholder="/uploads/…"
              />
            </Field>
          </div>
          <label className="btn-outline btn-sm mt-3 cursor-pointer">
            {uploading === 'coverUrl' ? <Spinner size={14} /> : <Icon name="image" size={14} />}
            {uploading === 'coverUrl' ? 'Uploading…' : 'Upload cover image'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => uploadImage(event, 'coverUrl')}
              disabled={Boolean(uploading)}
            />
          </label>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Shop details</h3>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name" htmlFor="profile-name" error={errors.name} required>
                <input
                  id="profile-name"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                />
              </Field>
              <Field label="Category" htmlFor="profile-category" error={errors.category} required>
                <select
                  id="profile-category"
                  className={`input ${errors.category ? 'input-error' : ''}`}
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                >
                  <option value="">Choose a category</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Tagline" htmlFor="profile-tagline" hint="One line that sums up your shop.">
              <input
                id="profile-tagline"
                className="input"
                maxLength={120}
                value={form.tagline}
                onChange={(event) => update('tagline', event.target.value)}
                placeholder="Fresh produce and daily essentials from nearby farms"
              />
            </Field>

            <Field
              label="Description"
              htmlFor="profile-description"
              error={errors.description}
              hint={`${form.description.trim().length}/1200 characters · at least 20`}
              required
            >
              <textarea
                id="profile-description"
                rows={5}
                maxLength={1200}
                className={`input resize-none ${errors.description ? 'input-error' : ''}`}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
              />
            </Field>

            <Field label="Tags" htmlFor="profile-tags" hint="Comma separated, up to 8.">
              <input
                id="profile-tags"
                className="input"
                value={form.tags}
                onChange={(event) => update('tags', event.target.value)}
                placeholder="Fresh produce, Organic, Home delivery in store"
              />
            </Field>

            <label className="flex items-start gap-3 rounded-xl bg-navy-50 p-4">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-navy-300 text-leaf-600 focus:ring-leaf-400"
                checked={form.bookable}
                onChange={(event) => update('bookable', event.target.checked)}
              />
              <span>
                <span className="block text-sm font-semibold text-navy-800">
                  Accept appointment requests
                </span>
                <span className="text-xs text-navy-500">
                  Turn this on for salons, repairs, tailoring and other time-based services.
                </span>
              </span>
            </label>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Address &amp; contact</h3>
          <div className="mt-4 space-y-4">
            <Field label="Street address" htmlFor="profile-line1" error={errors.line1} required>
              <input
                id="profile-line1"
                className={`input ${errors.line1 ? 'input-error' : ''}`}
                value={form.address.line1}
                onChange={(event) => updateAddress('line1', event.target.value)}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Area / locality" htmlFor="profile-area">
                <input
                  id="profile-area"
                  className="input"
                  value={form.address.area}
                  onChange={(event) => updateAddress('area', event.target.value)}
                />
              </Field>
              <Field label="City" htmlFor="profile-city" error={errors.city} required>
                <input
                  id="profile-city"
                  className={`input ${errors.city ? 'input-error' : ''}`}
                  value={form.address.city}
                  onChange={(event) => updateAddress('city', event.target.value)}
                />
              </Field>
              <Field label="Pincode" htmlFor="profile-pincode">
                <input
                  id="profile-pincode"
                  className="input"
                  value={form.address.pincode}
                  onChange={(event) => updateAddress('pincode', event.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact number" htmlFor="profile-phone" error={errors.phone} required>
                <input
                  id="profile-phone"
                  className={`input ${errors.phone ? 'input-error' : ''}`}
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                />
              </Field>
              <Field label="Business email" htmlFor="profile-email">
                <input
                  id="profile-email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Website (optional)" htmlFor="profile-website">
                <input
                  id="profile-website"
                  className="input"
                  value={form.website}
                  onChange={(event) => update('website', event.target.value)}
                  placeholder="https://"
                />
              </Field>
              <Field label="Opening hours" htmlFor="profile-hours">
                <input
                  id="profile-hours"
                  className="input"
                  value={form.openingHours}
                  onChange={(event) => update('openingHours', event.target.value)}
                  placeholder="Mon – Sat · 9:00 AM – 8:00 PM"
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Link to={business.slug ? `/business/${business.slug}` : '/vendor'} className="btn btn-ghost btn-md">
            <Icon name="eye" size={16} />
            Preview storefront
          </Link>
          <button type="submit" className="btn-primary btn-md" disabled={saving}>
            {saving ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={saveAccount} className="card p-5" noValidate>
          <h3 className="text-sm font-bold text-navy-900">Owner account</h3>
          <p className="mt-1 text-xs text-navy-500">Used to sign in to your dashboard.</p>

          {accountErrors.form ? (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {accountErrors.form}
            </div>
          ) : null}

          <div className="mt-4 space-y-4">
            <Field label="Your name" htmlFor="owner-name" error={accountErrors.name} required>
              <input
                id="owner-name"
                className={`input ${accountErrors.name ? 'input-error' : ''}`}
                value={account.name}
                onChange={(event) => setAccount((current) => ({ ...current, name: event.target.value }))}
              />
            </Field>
            <Field label="Phone" htmlFor="owner-phone">
              <input
                id="owner-phone"
                className="input"
                value={account.phone}
                onChange={(event) => setAccount((current) => ({ ...current, phone: event.target.value }))}
              />
            </Field>
            <Field label="Email" htmlFor="owner-email" hint="Email cannot be changed.">
              <input id="owner-email" className="input bg-navy-50" value={user?.email || ''} readOnly />
            </Field>
          </div>

          <button type="submit" className="btn-outline btn-md mt-4" disabled={savingAccount}>
            {savingAccount ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {savingAccount ? 'Saving…' : 'Update owner details'}
          </button>
        </form>

        <div className="space-y-4">
          <QRCard business={business} />
          <div className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Icon name="external" size={16} className="text-leaf-600" />
              Your storefront link
            </h3>
            <p className="mt-2 break-all rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-600">
              {window.location.origin}/business/{business.slug}
            </p>
            <Link to={`/business/${business.slug}`} className="btn-outline btn-sm mt-3">
              Open storefront
              <Icon name="arrowRight" size={14} />
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-navy-400">
              Category colours and layout are generated automatically — your logo and cover image
              are shown when you add them.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-navy-100 bg-white p-4">
        <p className="flex items-start gap-2 text-xs text-navy-500">
          <Icon name="info" size={14} className="mt-0.5 shrink-0 text-navy-400" />
          Changing your business name does not change your storefront link, so QR codes you have
          already printed keep working.
        </p>
        <p className="mt-2 flex items-start gap-2 text-xs text-navy-500">
          <Icon name="sparkles" size={14} className="mt-0.5 shrink-0 text-navy-400" />
          Category palette: {categoryStyle(form.category).blurb}
        </p>
      </div>
    </div>
  );
}
