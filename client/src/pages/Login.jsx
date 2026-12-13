import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { Spinner } from '../components/ui/Feedback';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const fillDemo = (role) => {
    setForm({ email: `${role}@localloop.test`, password: 'demo1234' });
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const data = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      const fallback = data.user.role === 'vendor' ? '/vendor' : '/account';
      navigate(redirect || fallback, { replace: true });
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      heading="Your neighbourhood, one login away."
      bullets={[
        { icon: 'search', title: 'Find what is nearby', text: 'Search local shops, salons and services by area.' },
        { icon: 'calendar', title: 'Book in seconds', text: 'Request appointments instead of waiting on hold.' },
        { icon: 'dashboard', title: 'One dashboard', text: 'Vendors manage products, offers and enquiries here.' },
      ]}
      title="Log in to LocalLoop"
      subtitle="Customers and vendors use the same sign-in."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-leaf-700 hover:text-leaf-800">
            Create a customer account
          </Link>{' '}
          or{' '}
          <Link to="/register-business" className="font-semibold text-leaf-700 hover:text-leaf-800">
            register your business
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

        <Field label="Email address" htmlFor="login-email" error={errors.email} required>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            value={form.email}
            onChange={update('email')}
            placeholder="you@example.com"
          />
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password} required>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`input pr-11 ${errors.password ? 'input-error' : ''}`}
              value={form.password}
              onChange={update('password')}
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-navy-400 transition hover:bg-navy-50 hover:text-navy-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name="eye" size={16} />
            </button>
          </div>
        </Field>

        <button type="submit" className="btn-primary btn-md w-full" disabled={submitting}>
          {submitting ? <Spinner size={16} /> : <Icon name="logout" size={16} className="rotate-180" />}
          {submitting ? 'Signing in…' : 'Log in'}
        </button>

        <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/60 p-3">
          <p className="text-xs font-semibold text-navy-600">Try the demo accounts</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => fillDemo('customer')} className="btn-outline btn-sm bg-white">
              <Icon name="user" size={14} />
              Customer demo
            </button>
            <button type="button" onClick={() => fillDemo('vendor')} className="btn-outline btn-sm bg-white">
              <Icon name="store" size={14} />
              Vendor demo
            </button>
          </div>
        </div>
      </form>
    </AuthShell>
  );
}
