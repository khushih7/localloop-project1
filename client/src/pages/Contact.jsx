import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Field from '../components/ui/Field';
import Icon from '../components/ui/Icon';
import { Spinner } from '../components/ui/Feedback';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FAQS = [
  {
    question: 'Is LocalLoop free for my shop?',
    answer:
      'Yes. Creating a business profile, adding products and sharing your storefront costs nothing. There is no commission on any sale you make in person.',
  },
  {
    question: 'Do you handle delivery or payments?',
    answer:
      'No. LocalLoop is a discovery and storefront platform, not a delivery app. Customers contact you or book a slot, and you settle payment directly with them.',
  },
  {
    question: 'How do customers find my business?',
    answer:
      'Through category browsing, search by name or area, your shareable storefront link and the QR code you print for your counter.',
  },
];

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: 'General enquiry', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) next.message = 'Tell us a little more (10+ characters).';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const response = await api.post('/contact', form);
      setSent(true);
      setForm({ name: '', email: '', subject: 'General enquiry', message: '' });
      toast.success(response.message);
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="max-w-2xl">
        <p className="section-eyebrow">Contact</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
          Talk to the LocalLoop team
        </h1>
        <p className="mt-3 text-navy-500">
          Questions about listing your shop, feedback on a storefront, or an idea for something
          missing? Send us a note and we will get back within one working day.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-4">
          <div className="card p-5">
            <span className="inline-flex rounded-xl bg-leaf-50 p-2.5 text-leaf-600">
              <Icon name="mail" size={18} />
            </span>
            <h2 className="mt-3 text-sm font-bold text-navy-900">Email</h2>
            <a
              href="mailto:hello@localloop.app"
              className="mt-1 block text-sm font-medium text-leaf-700 hover:text-leaf-800"
            >
              hello@localloop.app
            </a>
            <p className="mt-1 text-xs text-navy-400">We reply within one working day.</p>
          </div>

          <div className="card p-5">
            <span className="inline-flex rounded-xl bg-leaf-50 p-2.5 text-leaf-600">
              <Icon name="clock" size={18} />
            </span>
            <h2 className="mt-3 text-sm font-bold text-navy-900">Support hours</h2>
            <p className="mt-1 text-sm text-navy-600">Monday – Saturday, 10:00 AM – 6:00 PM IST</p>
            <p className="mt-1 text-xs text-navy-400">
              Vendors onboarding before a launch get priority.
            </p>
          </div>

          <div className="card p-5">
            <span className="inline-flex rounded-xl bg-leaf-50 p-2.5 text-leaf-600">
              <Icon name="mapPin" size={18} />
            </span>
            <h2 className="mt-3 text-sm font-bold text-navy-900">Where we work</h2>
            <p className="mt-1 text-sm text-navy-600">Indiranagar, Bengaluru, India</p>
            <p className="mt-1 text-xs text-navy-400">
              Built for neighbourhoods everywhere, starting with ours.
            </p>
          </div>

          <div className="rounded-2xl bg-navy-900 p-5 text-white">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Icon name="store" size={16} className="text-leaf-300" />
              Want to list your shop?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-navy-200">
              You do not need to wait for a reply — the registration form creates your storefront
              instantly.
            </p>
            <Link to="/register-business" className="btn-primary btn-sm mt-4">
              Register your business
              <Icon name="arrowRight" size={14} />
            </Link>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-navy-900">Send a message</h2>
          <p className="mt-1 text-sm text-navy-500">
            Every message is stored in our database so nothing gets lost.
          </p>

          {sent ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-leaf-200 bg-leaf-50 p-8 text-center">
              <span className="rounded-full bg-white p-3 text-leaf-600">
                <Icon name="checkCircle" size={26} />
              </span>
              <h3 className="mt-3 text-base font-bold text-navy-900">Message received</h3>
              <p className="mt-1 text-sm text-navy-600">
                Thanks for reaching out. We will reply to your email shortly.
              </p>
              <button type="button" onClick={() => setSent(false)} className="btn-outline btn-sm mt-4 bg-white">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {errors.form ? (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                  <p>{errors.form}</p>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" htmlFor="contact-name" error={errors.name} required>
                  <input
                    id="contact-name"
                    className={`input ${errors.name ? 'input-error' : ''}`}
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Email" htmlFor="contact-email" error={errors.email} required>
                  <input
                    id="contact-email"
                    type="email"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </Field>
              </div>

              <Field label="Subject" htmlFor="contact-subject">
                <select
                  id="contact-subject"
                  className="input"
                  value={form.subject}
                  onChange={update('subject')}
                >
                  <option>General enquiry</option>
                  <option>Listing my business</option>
                  <option>Problem with a storefront</option>
                  <option>Partnership or press</option>
                  <option>Feature suggestion</option>
                </select>
              </Field>

              <Field
                label="Message"
                htmlFor="contact-message"
                error={errors.message}
                hint={`${form.message.trim().length}/1500 characters`}
                required
              >
                <textarea
                  id="contact-message"
                  rows={6}
                  maxLength={1500}
                  className={`input resize-none ${errors.message ? 'input-error' : ''}`}
                  value={form.message}
                  onChange={update('message')}
                  placeholder="How can we help?"
                />
              </Field>

              <button type="submit" className="btn-primary btn-md w-full" disabled={submitting}>
                {submitting ? <Spinner size={16} /> : <Icon name="send" size={16} />}
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-bold text-navy-900">Common questions</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group card p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-bold text-navy-900 marker:content-none">
                {faq.question}
                <Icon
                  name="chevronDown"
                  size={16}
                  className="shrink-0 text-navy-400 transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-navy-500">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
