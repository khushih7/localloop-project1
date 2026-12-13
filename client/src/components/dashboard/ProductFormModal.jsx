import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import Field from '../ui/Field';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Feedback';

const EMPTY = {
  name: '',
  description: '',
  price: '',
  unit: 'per item',
  kind: 'product',
  imageUrl: '',
  durationMins: '',
  active: true,
};

export default function ProductFormModal({ open, onClose, businessId, product, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      product
        ? {
            name: product.name || '',
            description: product.description || '',
            price: String(product.price ?? ''),
            unit: product.unit || 'per item',
            kind: product.kind || 'product',
            imageUrl: product.imageUrl || '',
            durationMins: product.durationMins ? String(product.durationMins) : '',
            active: product.active !== false,
          }
        : EMPTY
    );
  }, [open, product]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((current) => ({ ...current, imageUrl: 'Choose a JPG, PNG or WEBP image.' }));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrors((current) => ({ ...current, imageUrl: 'Image must be smaller than 4 MB.' }));
      return;
    }
    setUploading(true);
    try {
      const response = await api.upload(file);
      update('imageUrl', response.url);
      toast.success('Image uploaded.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter a product or service name.';
    const price = Number(form.price);
    if (form.price === '' || !Number.isFinite(price) || price < 0) {
      next.price = 'Enter a valid price (0 or more).';
    }
    if (form.durationMins && Number(form.durationMins) < 0) {
      next.durationMins = 'Duration cannot be negative.';
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        unit: form.unit.trim() || (form.kind === 'service' ? 'per visit' : 'per item'),
        kind: form.kind,
        imageUrl: form.imageUrl.trim(),
        durationMins: Number(form.durationMins) || 0,
        active: form.active,
      };
      const response = product
        ? await api.put(`/products/${product.id}`, payload)
        : await api.post(`/businesses/${businessId}/products`, payload);
      toast.success(product ? 'Item updated.' : 'Item added to your storefront.');
      onSaved(response.product, Boolean(product));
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
      title={product ? 'Edit item' : 'Add a product or service'}
      description="This appears on your storefront immediately."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            <p>{errors.form}</p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'product', label: 'Product', icon: 'box', hint: 'Something you sell' },
            { value: 'service', label: 'Service', icon: 'scissors', hint: 'Something you do' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => update('kind', option.value)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                form.kind === option.value
                  ? 'border-leaf-500 bg-leaf-50 ring-2 ring-leaf-100'
                  : 'border-navy-200 bg-white hover:border-leaf-300'
              }`}
              aria-pressed={form.kind === option.value}
            >
              <span className="rounded-lg bg-white p-2 text-navy-600">
                <Icon name={option.icon} size={16} />
              </span>
              <span>
                <span className="block text-sm font-bold text-navy-900">{option.label}</span>
                <span className="text-xs text-navy-500">{option.hint}</span>
              </span>
            </button>
          ))}
        </div>

        <Field label="Name" htmlFor="product-name" error={errors.name} required>
          <input
            id="product-name"
            className={`input ${errors.name ? 'input-error' : ''}`}
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder={form.kind === 'service' ? 'Haircut & styling' : 'Alphonso mangoes'}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (₹)" htmlFor="product-price" error={errors.price} required>
            <input
              id="product-price"
              type="number"
              min="0"
              step="1"
              className={`input ${errors.price ? 'input-error' : ''}`}
              value={form.price}
              onChange={(event) => update('price', event.target.value)}
              placeholder="250"
            />
          </Field>
          <Field label="Unit" htmlFor="product-unit" hint="e.g. per kg, per piece, per visit">
            <input
              id="product-unit"
              className="input"
              value={form.unit}
              onChange={(event) => update('unit', event.target.value)}
              placeholder="per item"
            />
          </Field>
        </div>

        {form.kind === 'service' ? (
          <Field
            label="Duration in minutes (optional)"
            htmlFor="product-duration"
            error={errors.durationMins}
            hint="Helps customers pick an appointment slot."
          >
            <input
              id="product-duration"
              type="number"
              min="0"
              className={`input ${errors.durationMins ? 'input-error' : ''}`}
              value={form.durationMins}
              onChange={(event) => update('durationMins', event.target.value)}
              placeholder="45"
            />
          </Field>
        ) : null}

        <Field label="Description" htmlFor="product-description">
          <textarea
            id="product-description"
            rows={3}
            maxLength={500}
            className="input resize-none"
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="A short description customers will read on your storefront."
          />
        </Field>

        <Field label="Photo" error={errors.imageUrl} hint="Upload a photo or paste a link. Optional.">
          <div className="flex items-start gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-navy-200 bg-navy-50">
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-navy-300">
                  <Icon name="image" size={22} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <label className="btn-outline btn-sm cursor-pointer">
                {uploading ? <Spinner size={14} /> : <Icon name="upload" size={14} />}
                {uploading ? 'Uploading…' : 'Upload image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                  disabled={uploading}
                />
              </label>
              <input
                className={`input ${errors.imageUrl ? 'input-error' : ''}`}
                value={form.imageUrl}
                onChange={(event) => update('imageUrl', event.target.value)}
                placeholder="https://…"
              />
              {form.imageUrl ? (
                <button
                  type="button"
                  onClick={() => update('imageUrl', '')}
                  className="text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  Remove photo
                </button>
              ) : null}
            </div>
          </div>
        </Field>

        <label className="flex items-center gap-2.5 rounded-xl bg-navy-50 px-4 py-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-navy-300 text-leaf-600 focus:ring-leaf-400"
            checked={form.active}
            onChange={(event) => update('active', event.target.checked)}
          />
          <span className="text-sm font-medium text-navy-700">
            Show this item on my storefront
          </span>
        </label>

        <div className="flex flex-col-reverse gap-2 border-t border-navy-100 pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn btn-ghost btn-md">
            Cancel
          </button>
          <button type="submit" className="btn-primary btn-md" disabled={submitting || uploading}>
            {submitting ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {submitting ? 'Saving…' : product ? 'Save changes' : 'Add to storefront'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
