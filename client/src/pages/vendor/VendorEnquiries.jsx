import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { formatDateTime, timeAgo } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/ui/Icon';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader, Spinner, StatusBadge } from '../../components/ui/Feedback';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'read', label: 'Read' },
  { key: 'replied', label: 'Replied' },
  { key: 'closed', label: 'Closed' },
];

export default function VendorEnquiries() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/enquiries');
      setItems(response.items);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const base = { all: items.length, new: 0, read: 0, replied: 0, closed: 0 };
    items.forEach((item) => {
      base[item.status] = (base[item.status] || 0) + 1;
    });
    return base;
  }, [items]);

  const visible = filter === 'all' ? items : items.filter((item) => item.status === filter);

  const updateStatus = async (enquiry, status) => {
    setBusyId(enquiry.id);
    try {
      const response = await api.patch(`/enquiries/${enquiry.id}`, { status });
      setItems((current) =>
        current.map((item) => (item.id === enquiry.id ? { ...item, status: response.enquiry.status } : item))
      );
      toast.success(`Marked as ${status}.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.del(`/enquiries/${deleting.id}`);
      setItems((current) => current.filter((item) => item.id !== deleting.id));
      toast.success('Enquiry deleted.');
      setDeleting(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Customer enquiries</h2>
          <p className="mt-1 text-sm text-navy-500">
            {counts.all} total · {counts.new} waiting for a reply
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline btn-sm">
          <Icon name="refresh" size={14} />
          Refresh
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`chip shrink-0 ${filter === item.key ? 'chip-active' : ''}`}
          >
            {item.label}
            <span className={`text-xs ${filter === item.key ? 'text-white/80' : 'text-navy-400'}`}>
              {counts[item.key] || 0}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader label="Loading enquiries…" />
      ) : visible.length ? (
        <div className="space-y-3">
          {visible.map((enquiry) => (
            <article key={enquiry.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-navy-900">{enquiry.name}</h3>
                    <StatusBadge status={enquiry.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-navy-500">
                    <a href={`mailto:${enquiry.email}`} className="inline-flex items-center gap-1 hover:text-leaf-700">
                      <Icon name="mail" size={12} />
                      {enquiry.email}
                    </a>
                    {enquiry.phone ? (
                      <a
                        href={`tel:${enquiry.phone.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-leaf-700"
                      >
                        <Icon name="phone" size={12} />
                        {enquiry.phone}
                      </a>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Icon name="clock" size={12} />
                      {timeAgo(enquiry.createdAt)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleting(enquiry)}
                  className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                  aria-label="Delete enquiry"
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>

              <p className="mt-3 rounded-xl bg-navy-50/70 p-3.5 text-sm leading-relaxed text-navy-700">
                {enquiry.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {enquiry.status === 'new' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(enquiry, 'read')}
                    disabled={busyId === enquiry.id}
                    className="btn-outline btn-sm"
                  >
                    <Icon name="eye" size={14} />
                    Mark as read
                  </button>
                ) : null}
                <a
                  href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
                    `Re: your enquiry to ${enquiry.business?.name || 'our business'}`
                  )}`}
                  className="btn-primary btn-sm"
                  onClick={() => {
                    if (enquiry.status !== 'replied') updateStatus(enquiry, 'replied');
                  }}
                >
                  <Icon name="send" size={14} />
                  Reply by email
                </a>
                {enquiry.status !== 'closed' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(enquiry, 'closed')}
                    disabled={busyId === enquiry.id}
                    className="btn btn-ghost btn-sm"
                  >
                    <Icon name="checkCircle" size={14} />
                    Close
                  </button>
                ) : null}
                {busyId === enquiry.id ? <Spinner size={14} className="text-leaf-600" /> : null}
                <span className="ml-auto text-[11px] text-navy-400">
                  {formatDateTime(enquiry.createdAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="message"
          title={items.length ? 'No enquiries in this view' : 'No enquiries yet'}
          description={
            items.length
              ? 'Switch to another status filter to see the rest.'
              : 'Share your storefront link or QR code — enquiries from customers will land here.'
          }
        />
      )}

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this enquiry?"
        description="The message will be removed permanently."
        size="sm"
      >
        <p className="rounded-xl bg-navy-50 p-4 text-sm text-navy-700">
          <span className="font-semibold">{deleting?.name}</span> — {deleting?.message}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleting(null)} className="btn btn-ghost btn-md">
            Keep it
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={deleteBusy}
            className="btn btn-md bg-red-600 text-white hover:bg-red-700"
          >
            {deleteBusy ? <Spinner size={16} /> : <Icon name="trash" size={16} />}
            {deleteBusy ? 'Deleting…' : 'Delete enquiry'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
