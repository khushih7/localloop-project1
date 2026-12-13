import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { Spinner } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number.';
    }
    if (form.password.length < 6) next.password = 'Use at least 6 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: 'customer',
      });
      toast.success(`Welcome to LocalLoop, ${data.user.name.split(' ')[0]}!`);
      navigate('/account', { replace: true });
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="For customers"
      heading="Support the shops that make your street yours."
      bullets={[
        { icon: 'mapPin', title: 'Discover nearby', text: 'Filter by category and neighbourhood, not by ads.' },
        { icon: 'heart', title: 'Save favourites', text: 'Keep your regulars one tap away.' },
        { icon: 'tag', title: 'Catch local offers', text: 'See festival discounts and weekday specials.' },
      ]}
      title="Create your account"
      subtitle="Save businesses, send enquiries and book appointments."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-leaf-700 hover:text-leaf-800">
            Log in
          </Link>
          . Running a shop?{' '}
          <Link to="/register-business" className="font-semibold text-leaf-700 hover:text-leaf-800">
            Register your business
          </Link>
          .
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <Field label="Full name" htmlFor="register-name" error={errors.name} required>
          <input
            id="register-name"
            className={`input ${errors.name ? 'input-error' : ''}`}
            value={form.name}
            onChange={update('name')}
            placeholder="Priya Nair"
            autoComplete="name"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email address" htmlFor="register-email" error={errors.email} required>
            <input
              id="register-email"
              type="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>
          <Field label="Phone (optional)" htmlFor="register-phone" error={errors.phone}>
            <input
              id="register-phone"
              className={`input ${errors.phone ? 'input-error' : ''}`}
              value={form.phone}
              onChange={update('phone')}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Password"
            htmlFor="register-password"
            error={errors.password}
            hint="At least 6 characters"
            required
          >
            <input
              id="register-password"
              type="password"
              className={`input ${errors.password ? 'input-error' : ''}`}
              value={form.password}
              onChange={update('password')}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </Field>
          <Field label="Confirm password" htmlFor="register-confirm" error={errors.confirm} required>
            <input
              id="register-confirm"
              type="password"
              className={`input ${errors.confirm ? 'input-error' : ''}`}
              value={form.confirm}
              onChange={update('confirm')}
              placeholder="Repeat your password"
              autoComplete="new-password"
            />
          </Field>
        </div>

        <button type="submit" className="btn-primary btn-md w-full" disabled={submitting}>
          {submitting ? <Spinner size={16} /> : <Icon name="user" size={16} />}
          {submitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-xs leading-relaxed text-navy-400">
          By creating an account you agree to keep enquiries respectful and use vendor contact
          details only for genuine questions.
        </p>
      </form>
    </AuthShell>
  );
}
