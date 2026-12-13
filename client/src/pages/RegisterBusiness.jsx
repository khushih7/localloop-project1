import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { Spinner } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, categoryStyle } from '../lib/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INITIAL = {
  businessName: '',
  name: '',
  email: '',
  password: '',
  category: '',
  description: '',
  addressLine: '',
  area: '',
  city: '',
  pincode: '',
  contactPhone: '',
  openingHours: '',
};

export default function RegisterBusiness() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.businessName.trim().length < 2) next.businessName = 'Enter your business name.';
    if (form.name.trim().length < 2) next.name = 'Enter the owner name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 6) next.password = 'Use at least 6 characters.';
    if (!CATEGORIES.includes(form.category)) next.category = 'Choose a category.';
    if (form.description.trim().length < 20) {
      next.description = 'Write at least 20 characters about your business.';
    }
    if (form.addressLine.trim().length < 3) next.addressLine = 'Enter your street address.';
    if (form.city.trim().length < 2) next.city = 'Enter your city.';
    if (form.contactPhone.replace(/\D/g, '').length < 7) {
      next.contactPhone = 'Enter a valid contact number.';
    }
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        role: 'vendor',
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.contactPhone.trim(),
        businessName: form.businessName.trim(),
        category: form.category,
        description: form.description.trim(),
        addressLine: form.addressLine.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        contactPhone: form.contactPhone.trim(),
        openingHours: form.openingHours.trim() || undefined,
      });
      toast.success('Your storefront is live. Add your first products!');
      navigate('/vendor', { replace: true });
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="For vendors"
      heading="Your shop deserves a proper home online."
      bullets={[
        { icon: 'store', title: 'Digital storefront', text: 'A shareable page with your products, prices and hours.' },
        { icon: 'qr', title: 'QR code included', text: 'Print it for your counter and let customers scan.' },
        { icon: 'trendingUp', title: 'Know what works', text: 'Views, enquiries and appointments in one place.' },
      ]}
      title="Register your business"
      subtitle="Free for local businesses. Your storefront goes live immediately."
      footer={
        <>
          Already listed?{' '}
          <Link to="/login" className="font-semibold text-leaf-700 hover:text-leaf-800">
            Log in to your dashboard
          </Link>
          .
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {errors.form ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-500">
            <Icon name="store" size={15} className="text-leaf-600" />
            Business details
          </h2>

          <Field label="Business name" htmlFor="biz-name" error={errors.businessName} required>
            <input
              id="biz-name"
              className={`input ${errors.businessName ? 'input-error' : ''}`}
              value={form.businessName}
              onChange={update('businessName')}
              placeholder="Green Basket Grocers"
              autoComplete="organization"
            />
          </Field>

          <Field label="Business category" htmlFor="biz-category" error={errors.category} required>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((category) => {
                const style = categoryStyle(category);
                const active = form.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setForm((current) => ({ ...current, category }));
                      setErrors((current) => ({ ...current, category: undefined }));
                    }}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'border-leaf-500 bg-leaf-50 text-leaf-800 ring-2 ring-leaf-100'
                        : 'border-navy-200 bg-white text-navy-600 hover:border-leaf-300'
                    }`}
                    aria-pressed={active}
                  >
                    <span
                      className="rounded-lg p-1.5 text-white"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${style.gradients[0][0]}, ${style.gradients[0][1]})`,
                      }}
                    >
                      <Icon name={style.icon} size={14} />
                    </span>
                    {category}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field
            label="What do you sell or offer?"
            htmlFor="biz-description"
            error={errors.description}
            hint={`${form.description.trim().length}/1200 characters · at least 20`}
            required
          >
            <textarea
              id="biz-description"
              rows={4}
              maxLength={1200}
              className={`input resize-none ${errors.description ? 'input-error' : ''}`}
              value={form.description}
              onChange={update('description')}
              placeholder="Tell customers what makes your shop special, what you stock and how to find you."
            />
          </Field>
        </section>

        <section className="space-y-4 border-t border-navy-100 pt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-500">
            <Icon name="user" size={15} className="text-leaf-600" />
            Owner account
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Owner name" htmlFor="biz-owner" error={errors.name} required>
              <input
                id="biz-owner"
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={form.name}
                onChange={update('name')}
                placeholder="Ravi Kumar"
                autoComplete="name"
              />
            </Field>
            <Field label="Contact number" htmlFor="biz-phone" error={errors.contactPhone} required>
              <input
                id="biz-phone"
                className={`input ${errors.contactPhone ? 'input-error' : ''}`}
                value={form.contactPhone}
                onChange={update('contactPhone')}
                placeholder="+91 98450 11223"
                autoComplete="tel"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email address" htmlFor="biz-email" error={errors.email} required>
              <input
                id="biz-email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={form.email}
                onChange={update('email')}
                placeholder="shop@example.com"
                autoComplete="email"
              />
            </Field>
            <Field
              label="Password"
              htmlFor="biz-password"
              error={errors.password}
              hint="At least 6 characters"
              required
            >
              <input
                id="biz-password"
                type="password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                value={form.password}
                onChange={update('password')}
                placeholder="Create a password"
                autoComplete="new-password"
              />
            </Field>
          </div>
        </section>

        <section className="space-y-4 border-t border-navy-100 pt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-500">
            <Icon name="mapPin" size={15} className="text-leaf-600" />
            Address &amp; hours
          </h2>

          <Field label="Street address" htmlFor="biz-address" error={errors.addressLine} required>
            <input
              id="biz-address"
              className={`input ${errors.addressLine ? 'input-error' : ''}`}
              value={form.addressLine}
              onChange={update('addressLine')}
              placeholder="12, 100 Feet Road"
              autoComplete="street-address"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Area / locality" htmlFor="biz-area">
              <input
                id="biz-area"
                className="input"
                value={form.area}
                onChange={update('area')}
                placeholder="Indiranagar"
              />
            </Field>
            <Field label="City" htmlFor="biz-city" error={errors.city} required>
              <input
                id="biz-city"
                className={`input ${errors.city ? 'input-error' : ''}`}
                value={form.city}
                onChange={update('city')}
                placeholder="Bengaluru"
                autoComplete="address-level2"
              />
            </Field>
            <Field label="Pincode" htmlFor="biz-pincode">
              <input
                id="biz-pincode"
                className="input"
                value={form.pincode}
                onChange={update('pincode')}
                placeholder="560038"
                inputMode="numeric"
                autoComplete="postal-code"
              />
            </Field>
          </div>

          <Field
            label="Opening hours (optional)"
            htmlFor="biz-hours"
            hint="Shown on your storefront. Defaults to Mon – Sat, 9:00 AM – 8:00 PM."
          >
            <input
              id="biz-hours"
              className="input"
              value={form.openingHours}
              onChange={update('openingHours')}
              placeholder="Mon – Sat · 9:00 AM – 8:00 PM"
            />
          </Field>
        </section>

        <button type="submit" className="btn-primary btn-md w-full" disabled={submitting}>
          {submitting ? <Spinner size={16} /> : <Icon name="store" size={16} />}
          {submitting ? 'Creating your storefront…' : 'Create my storefront'}
        </button>
      </form>
    </AuthShell>
  );
}
