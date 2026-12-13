import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { formatAppointmentDate, formatDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/ui/Icon';
import { EmptyState, PageLoader, Spinner, StatusBadge } from '../../components/ui/Feedback';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function VendorAppointments() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/appointments');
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
    const base = { all: items.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    items.forEach((item) => {
      base[item.status] = (base[item.status] || 0) + 1;
    });
    return base;
  }, [items]);

  const visible = filter === 'all' ? items : items.filter((item) => item.status === filter);

  const updateStatus = async (appointment, status) => {
    setBusyId(appointment.id);
    try {
      const response = await api.patch(`/appointments/${appointment.id}`, { status });
      setItems((current) =>
        current.map((item) =>
          item.id === appointment.id ? { ...item, status: response.appointment.status } : item
        )
      );
      const messages = {
        confirmed: 'Appointment confirmed.',
        completed: 'Marked as completed.',
        cancelled: 'Appointment cancelled.',
      };
      toast.success(messages[status] || 'Appointment updated.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Appointment requests</h2>
          <p className="mt-1 text-sm text-navy-500">
            {counts.all} requests · {counts.pending} waiting for confirmation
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
        <PageLoader label="Loading appointments…" />
      ) : visible.length ? (
        <div className="space-y-3">
          {visible.map((appointment) => (
            <article key={appointment.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3">
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                    <Icon name="calendar" size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-navy-900">{appointment.customerName}</h3>
                      <StatusBadge status={appointment.status} />
                    </div>
                    <p className="mt-1 text-sm font-medium text-navy-700">{appointment.serviceName}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-navy-500">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="calendar" size={12} />
                        {formatAppointmentDate(appointment.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="clock" size={12} />
                        {appointment.time}
                      </span>
                      <a
                        href={`tel:${appointment.phone.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-leaf-700"
                      >
                        <Icon name="phone" size={12} />
                        {appointment.phone}
                      </a>
                      {appointment.email ? (
                        <a
                          href={`mailto:${appointment.email}`}
                          className="inline-flex items-center gap-1 hover:text-leaf-700"
                        >
                          <Icon name="mail" size={12} />
                          {appointment.email}
                        </a>
                      ) : null}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-navy-400">
                  Requested {formatDateTime(appointment.createdAt)}
                </span>
              </div>

              {appointment.notes ? (
                <p className="mt-3 rounded-xl bg-navy-50/70 p-3 text-sm text-navy-600">
                  <span className="font-semibold text-navy-800">Customer note:</span>{' '}
                  {appointment.notes}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-navy-100 pt-3">
                {appointment.status === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(appointment, 'confirmed')}
                    disabled={busyId === appointment.id}
                    className="btn-primary btn-sm"
                  >
                    <Icon name="check" size={14} />
                    Confirm
                  </button>
                ) : null}
                {appointment.status === 'confirmed' ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(appointment, 'completed')}
                    disabled={busyId === appointment.id}
                    className="btn-primary btn-sm"
                  >
                    <Icon name="checkCircle" size={14} />
                    Mark completed
                  </button>
                ) : null}
                {['pending', 'confirmed'].includes(appointment.status) ? (
                  <button
                    type="button"
                    onClick={() => updateStatus(appointment, 'cancelled')}
                    disabled={busyId === appointment.id}
                    className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                  >
                    <Icon name="xCircle" size={14} />
                    Cancel
                  </button>
                ) : null}
                {busyId === appointment.id ? <Spinner size={14} className="text-leaf-600" /> : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="calendar"
          title={items.length ? 'Nothing in this view' : 'No appointment requests yet'}
          description={
            items.length
              ? 'Switch filters to see other requests.'
              : 'Turn on appointments in your business profile so customers can request slots.'
          }
        />
      )}
    </div>
  );
}
