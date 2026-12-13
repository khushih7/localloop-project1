import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import Field from '../ui/Field';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Feedback';

const EMPTY = {
  title: '',
  description: '',
  discountLabel: '',
  code: '',
  validUntil: '',
  active: true,
};

const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export default function OfferFormModal({ open, onClose, businessId, offer, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      offer
        ? {
            title: offer.title || '',
            description: offer.description || '',
            discountLabel: offer.discountLabel || '',
            code: offer.code || '',
            validUntil: toDateInput(offer.validUntil),
            active: offer.active !== false,
          }
        : EMPTY
    );
  }, [open, offer]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = 'Give your offer a title.';
    if (form.validUntil && form.validUntil < new Date().toISOString().slice(0, 10)) {
      next.validUntil = 'Pick today or a future date.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        discountLabel: form.discountLabel.trim(),
        code: form.code.trim(),
        validUntil: form.validUntil || null,
        active: form.active,
      };
      const response = offer
        ? await api.put(`/offers/${offer.id}`, payload)
        : await api.post(`/businesses/${businessId}/offers`, payload);
      toast.success(offer ? 'Offer updated.' : 'Offer published on your storefront.');
      onSaved(response.offer, Boolean(offer));
      onClose();
    } catch (error) {
      setErrors({ form: error.message });
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={offer ? 'Edit offer' : 'Create an offer'}
      description="Offers appear on your storefront and in the customer's saved view."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <Field label="Offer title" htmlFor="offer-title" error={errors.title} required>
          <input
            id="offer-title"
            className={`input ${errors.title ? 'input-error' : ''}`}
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="Weekend fresh sale"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Discount label"
            htmlFor="offer-discount"
            hint="Shown as a badge, e.g. 20% OFF"
          >
            <input
              id="offer-discount"
              className="input"
              value={form.discountLabel}
              onChange={(event) => update('discountLabel', event.target.value)}
              placeholder="20% OFF"
              maxLength={30}
            />
          </Field>
          <Field label="Promo code (optional)" htmlFor="offer-code" hint="Customers show this in store.">
            <input
              id="offer-code"
              className="input uppercase"
              value={form.code}
              onChange={(event) => update('code', event.target.value)}
              placeholder="FRESH20"
              maxLength={24}
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="offer-description">
          <textarea
            id="offer-description"
            rows={3}
            maxLength={400}
            className="input resize-none"
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="What is included, when it applies, and any conditions."
          />
        </Field>

        <Field
          label="Valid until (optional)"
          htmlFor="offer-valid"
          error={errors.validUntil}
          hint="Leave blank for an open-ended offer."
        >
          <input
            id="offer-valid"
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            className={`input ${errors.validUntil ? 'input-error' : ''}`}
            value={form.validUntil}
            onChange={(event) => update('validUntil', event.target.value)}
          />
        </Field>

        <label className="flex items-center gap-2.5 rounded-xl bg-navy-50 px-4 py-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-navy-300 text-leaf-600 focus:ring-leaf-400"
            checked={form.active}
            onChange={(event) => update('active', event.target.checked)}
          />
          <span className="text-sm font-medium text-navy-700">Publish this offer now</span>
        </label>

        <div className="flex flex-col-reverse gap-2 border-t border-navy-100 pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn btn-ghost btn-md">
            Cancel
          </button>
          <button type="submit" className="btn-primary btn-md" disabled={submitting}>
            {submitting ? <Spinner size={16} /> : <Icon name="tag" size={16} />}
            {submitting ? 'Saving…' : offer ? 'Save changes' : 'Publish offer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
