import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader, Spinner } from '../../components/ui/Feedback';
import OfferFormModal from '../../components/dashboard/OfferFormModal';

export default function VendorOffers() {
  const { business } = useAuth();
  const toast = useToast();

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    if (!business?.id) return;
    setLoading(true);
    try {
      const response = await api.get(`/businesses/${business.id}/offers`);
      setOffers(response.items);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [business?.id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaved = (offer, isEdit) => {
    setOffers((current) =>
      isEdit ? current.map((item) => (item.id === offer.id ? offer : item)) : [offer, ...current]
    );
    setEditing(null);
  };

  const toggleActive = async (offer) => {
    setTogglingId(offer.id);
    try {
      const response = await api.put(`/offers/${offer.id}`, { active: !offer.active });
      setOffers((current) => current.map((item) => (item.id === offer.id ? response.offer : item)));
      toast.success(response.offer.active ? 'Offer is live.' : 'Offer paused.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.del(`/offers/${deleting.id}`);
      setOffers((current) => current.filter((item) => item.id !== deleting.id));
      toast.success('Offer deleted.');
      setDeleting(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const activeCount = offers.filter((offer) => offer.active).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Offers &amp; promotions</h2>
          <p className="mt-1 text-sm text-navy-500">
            {offers.length} created · {activeCount} live on your storefront
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="btn-primary btn-sm"
        >
          <Icon name="plus" size={14} />
          Create offer
        </button>
      </div>

      {loading ? (
        <PageLoader label="Loading your offers…" />
      ) : offers.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {offers.map((offer) => (
            <article key={offer.id} className="card overflow-hidden">
              <div className="flex items-start justify-between gap-2 border-b border-navy-100 bg-gradient-to-br from-amber-50 to-white px-5 py-3">
                <span className="badge bg-amber-400 text-navy-900">
                  <Icon name="tag" size={12} />
                  {offer.discountLabel || 'Offer'}
                </span>
                <span
                  className={`badge ${
                    offer.active ? 'bg-leaf-100 text-leaf-700' : 'bg-navy-100 text-navy-500'
                  }`}
                >
                  {offer.active ? 'Live' : 'Paused'}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-base font-bold text-navy-900">{offer.title}</h3>
                <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-navy-500">
                  {offer.description || 'No description added.'}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-navy-400">
                  {offer.code ? (
                    <span className="rounded-md border border-dashed border-amber-300 bg-amber-50 px-2 py-1 font-bold text-amber-800">
                      {offer.code}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Icon name="calendar" size={13} />
                    {offer.validUntil ? `Till ${formatDate(offer.validUntil)}` : 'No end date'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-100 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(offer)}
                    disabled={togglingId === offer.id}
                    className="btn-outline btn-sm"
                  >
                    {togglingId === offer.id ? (
                      <Spinner size={13} />
                    ) : (
                      <Icon name="eye" size={14} />
                    )}
                    {offer.active ? 'Pause' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(offer);
                      setFormOpen(true);
                    }}
                    className="btn-outline btn-sm"
                  >
                    <Icon name="pen" size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(offer)}
                    className="btn-danger btn-sm"
                    aria-label={`Delete ${offer.title}`}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="tag"
          title="No offers yet"
          description="A small weekday discount or festival special is the quickest way to turn a browser into a customer."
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
              Create your first offer
            </button>
          }
        />
      )}

      {business?.slug ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-leaf-200 bg-leaf-50 p-4">
          <p className="text-sm font-medium text-leaf-900">
            Offers are visible on your public storefront as soon as they are live.
          </p>
          <Link to={`/business/${business.slug}`} className="btn-outline btn-sm bg-white">
            <Icon name="external" size={14} />
            View storefront
          </Link>
        </div>
      ) : null}

      <OfferFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        businessId={business?.id}
        offer={editing}
        onSaved={handleSaved}
      />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this offer?"
        description="It will be removed from your storefront immediately."
        size="sm"
      >
        <p className="rounded-xl bg-navy-50 p-4 text-sm font-semibold text-navy-800">
          {deleting?.title}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleting(null)} className="btn btn-ghost btn-md">
            Keep it
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={busy}
            className="btn btn-md bg-red-600 text-white hover:bg-red-700"
          >
            {busy ? <Spinner size={16} /> : <Icon name="trash" size={16} />}
            {busy ? 'Deleting…' : 'Delete offer'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
