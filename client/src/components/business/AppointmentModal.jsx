import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { todayISO } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import Field from '../ui/Field';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Feedback';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_SLOTS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
];

export default function AppointmentModal({ open, onClose, business, services = [] }) {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    serviceName: '',
    date: '',
    time: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const minDate = useMemo(() => todayISO(), []);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setErrors({});
    setForm({
      customerName: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      serviceName: services[0]?.name || '',
      date: minDate,
      time: '',
      notes: '',
    });
  }, [open, user, services, minDate]);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.customerName.trim().length < 2) next.customerName = 'Please enter your name.';
    if (form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number.';
    if (form.email && !EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.serviceName) next.serviceName = 'Choose a service.';
    if (!form.date) next.date = 'Choose a date.';
    else if (form.date < minDate) next.date = 'Choose today or a future date.';
    if (!form.time) next.time = 'Choose a time slot.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const data = await api.post(`/businesses/${business.id}/appointments`, form);
      setSent(true);
      toast.success(data.message || 'Appointment request sent.');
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
      title={`Book with ${business?.name || 'vendor'}`}
      description="Request a slot — the business will confirm it with you directly."
    >
      {sent ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="rounded-full bg-leaf-50 p-4 text-leaf-600">
            <Icon name="calendar" size={30} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-navy-900">Appointment requested</h3>
          <p className="mt-1.5 max-w-sm text-sm text-navy-500">
            {business.name} will confirm your {form.serviceName} slot. You can follow the status in
            your account.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={onClose} className="btn-primary btn-md">
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setForm((current) => ({ ...current, time: '', notes: '' }));
              }}
              className="btn-outline btn-md"
            >
              Book another slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" htmlFor="appt-name" error={errors.customerName} required>
              <input
                id="appt-name"
                className={`input ${errors.customerName ? 'input-error' : ''}`}
                value={form.customerName}
                onChange={update('customerName')}
                placeholder="Your full name"
                autoComplete="name"
              />
            </Field>
            <Field label="Phone" htmlFor="appt-phone" error={errors.phone} required>
              <input
                id="appt-phone"
                className={`input ${errors.phone ? 'input-error' : ''}`}
                value={form.phone}
                onChange={update('phone')}
                placeholder="+91 98765 43210"
                autoComplete="tel"
              />
            </Field>
          </div>
          <Field label="Email (optional)" htmlFor="appt-email" error={errors.email}>
            <input
              id="appt-email"
              type="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>
          <Field
            label="Service"
            htmlFor="appt-service"
            error={errors.serviceName}
            hint={services.length ? undefined : 'Tell the business what you need.'}
            required
          >
            {services.length ? (
              <select
                id="appt-service"
                className={`input ${errors.serviceName ? 'input-error' : ''}`}
                value={form.serviceName}
                onChange={update('serviceName')}
              >
                <option value="">Choose a service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.name}>
                    {service.name} — ₹{service.price}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="appt-service"
                className={`input ${errors.serviceName ? 'input-error' : ''}`}
                value={form.serviceName}
                onChange={update('serviceName')}
                placeholder="e.g. Haircut and styling"
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date" htmlFor="appt-date" error={errors.date} required>
              <input
                id="appt-date"
                type="date"
                min={minDate}
                className={`input ${errors.date ? 'input-error' : ''}`}
                value={form.date}
                onChange={update('date')}
              />
            </Field>
            <Field label="Preferred time" htmlFor="appt-time" error={errors.time} required>
              <select
                id="appt-time"
                className={`input ${errors.time ? 'input-error' : ''}`}
                value={form.time}
                onChange={update('time')}
              >
                <option value="">Choose a slot</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Anything to note? (optional)" htmlFor="appt-notes">
            <textarea
              id="appt-notes"
              rows={3}
              maxLength={500}
              className="input resize-none"
              value={form.notes}
              onChange={update('notes')}
              placeholder="Allergies, preferred stylist, device model…"
            />
          </Field>
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-md">
              Cancel
            </button>
            <button type="submit" className="btn-primary btn-md" disabled={submitting}>
              {submitting ? <Spinner size={16} /> : <Icon name="calendar" size={16} />}
              {submitting ? 'Sending…' : 'Request appointment'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
