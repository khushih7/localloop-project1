import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader, Spinner } from '../../components/ui/Feedback';
import { ProductArt } from '../../components/business/BusinessArt';
import ProductFormModal from '../../components/dashboard/ProductFormModal';

export default function VendorProducts() {
  const { business } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    if (!business?.id) return;
    setLoading(true);
    try {
      const response = await api.get(`/businesses/${business.id}/products`);
      setItems(response.items);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [business?.id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: items.length,
      product: items.filter((item) => item.kind === 'product').length,
      service: items.filter((item) => item.kind === 'service').length,
      hidden: items.filter((item) => !item.active).length,
    }),
    [items]
  );

  const visible = items.filter((item) => {
    if (filter !== 'all' && item.kind !== filter) return false;
    if (query.trim() && !item.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
    return true;
  });

  const handleSaved = (product, isEdit) => {
    setItems((current) =>
      isEdit ? current.map((item) => (item.id === product.id ? product : item)) : [...current, product]
    );
    setEditing(null);
  };

  const toggleActive = async (item) => {
    setTogglingId(item.id);
    try {
      const response = await api.put(`/products/${item.id}`, { active: !item.active });
      setItems((current) => current.map((entry) => (entry.id === item.id ? response.product : entry)));
      toast.success(response.product.active ? 'Now visible on your storefront.' : 'Hidden from customers.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/products/${deleting.id}`);
      setItems((current) => current.filter((item) => item.id !== deleting.id));
      toast.success(`“${deleting.name}” deleted.`);
      setDeleting(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeletingBusy(false);
    }
  };

  if (!business) {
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Products &amp; services</h2>
          <p className="mt-1 text-sm text-navy-500">
            {counts.all} listed · {counts.product} products · {counts.service} services
            {counts.hidden ? ` · ${counts.hidden} hidden` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          {business.slug ? (
            <Link to={`/business/${business.slug}`} className="btn-outline btn-sm">
              <Icon name="external" size={14} />
              Preview
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-primary btn-sm"
          >
            <Icon name="plus" size={14} />
            Add item
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: `All (${counts.all})` },
          { key: 'product', label: `Products (${counts.product})` },
          { key: 'service', label: `Services (${counts.service})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`chip ${filter === tab.key ? 'chip-active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Icon
            name="search"
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input py-2 pl-9 text-sm"
            placeholder="Search your items"
            aria-label="Search products"
          />
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading your catalogue…" />
      ) : visible.length ? (
        <div className="card divide-y divide-navy-100 overflow-hidden">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 p-4 transition hover:bg-navy-50/40 sm:flex-row sm:items-center"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                <ProductArt item={item} category={business.category} className="h-16 w-16" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-bold text-navy-900">{item.name}</p>
                  <span className="badge bg-navy-50 capitalize text-navy-600">{item.kind}</span>
                  {!item.active ? (
                    <span className="badge bg-amber-50 text-amber-700">Hidden</span>
                  ) : null}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-navy-500">
                  {item.description || 'No description yet'}
                </p>
                <p className="mt-1 text-sm font-bold text-navy-900">
                  {formatPrice(item.price)}
                  <span className="ml-1 text-xs font-normal text-navy-400">
                    {item.unit}
                    {item.durationMins ? ` · ${item.durationMins} min` : ''}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  disabled={togglingId === item.id}
                  className="btn-outline btn-sm"
                >
                  {togglingId === item.id ? <Spinner size={13} /> : <Icon name="eye" size={14} />}
                  {item.active ? 'Hide' : 'Show'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(item);
                    setFormOpen(true);
                  }}
                  className="btn-outline btn-sm"
                >
                  <Icon name="pen" size={14} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(item)}
                  className="btn-danger btn-sm"
                  aria-label={`Delete ${item.name}`}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="box"
          title={items.length ? 'No items match this view' : 'Your catalogue is empty'}
          description={
            items.length
              ? 'Try a different filter or search term.'
              : 'Add your first product or service so customers know what you offer.'
          }
          action={
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="btn-primary btn-md"
            >
              <Icon name="plus" size={16} />
              Add your first item
            </button>
          }
        />
      )}

      <div className="rounded-2xl border border-navy-100 bg-white p-4">
        <p className="flex items-center gap-2 text-xs font-semibold text-navy-600">
          <Icon name="info" size={14} className="text-navy-400" />
          Hidden items stay saved but do not appear on your public storefront.
        </p>
      </div>

      <ProductFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        businessId={business.id}
        product={editing}
        onSaved={handleSaved}
      />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this item?"
        description="Customers will no longer see it on your storefront. This cannot be undone."
        size="sm"
      >
        <p className="rounded-xl bg-navy-50 p-4 text-sm font-semibold text-navy-800">
          {deleting?.name}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleting(null)} className="btn btn-ghost btn-md">
            Keep it
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={deletingBusy}
            className="btn btn-md bg-red-600 text-white hover:bg-red-700"
          >
            {deletingBusy ? <Spinner size={16} /> : <Icon name="trash" size={16} />}
            {deletingBusy ? 'Deleting…' : 'Delete item'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
