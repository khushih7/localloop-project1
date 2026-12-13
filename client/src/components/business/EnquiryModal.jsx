import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import Field from '../ui/Field';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Feedback';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function EnquiryModal({ open, onClose, business }) {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setErrors({});
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      message: '',
    });
  }, [open, user]);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.phone && form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number.';
    }
    if (form.message.trim().length < 10) next.message = 'Add a few more details (10+ characters).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const data = await api.post(`/businesses/${business.id}/enquiries`, form);
      setSent(true);
      toast.success(data.message || 'Your enquiry has been sent.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Contact ${business?.name || 'vendor'}`}
      description="Send your question straight to the shop. They reply by email or phone."
    >
      {sent ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="rounded-full bg-leaf-50 p-4 text-leaf-600">
            <Icon name="checkCircle" size={30} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-navy-900">Enquiry sent</h3>
          <p className="mt-1.5 max-w-sm text-sm text-navy-500">
            {business.name} has received your message. You can track replies from your account.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={onClose} className="btn-primary btn-md">
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setForm((current) => ({ ...current, message: '' }));
              }}
              className="btn-outline btn-md"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" htmlFor="enquiry-name" error={errors.name} required>
              <input
                id="enquiry-name"
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={form.name}
                onChange={update('name')}
                placeholder="Priya Nair"
                autoComplete="name"
              />
            </Field>
            <Field label="Email" htmlFor="enquiry-email" error={errors.email} required>
              <input
                id="enquiry-email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={form.email}
                onChange={update('email')}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </Field>
          </div>
          <Field label="Phone (optional)" htmlFor="enquiry-phone" error={errors.phone}>
            <input
              id="enquiry-phone"
              className={`input ${errors.phone ? 'input-error' : ''}`}
              value={form.phone}
              onChange={update('phone')}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
          </Field>
          <Field
            label="Message"
            htmlFor="enquiry-message"
            error={errors.message}
            hint={`${form.message.trim().length}/1000 characters`}
            required
          >
            <textarea
              id="enquiry-message"
              rows={4}
              className={`input resize-none ${errors.message ? 'input-error' : ''}`}
              value={form.message}
              onChange={update('message')}
              maxLength={1000}
              placeholder="Hi! I would like to know about…"
            />
          </Field>
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-md">
              Cancel
            </button>
            <button type="submit" className="btn-primary btn-md" disabled={submitting}>
              {submitting ? <Spinner size={16} /> : <Icon name="send" size={16} />}
              {submitting ? 'Sending…' : 'Send enquiry'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
