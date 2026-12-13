import { formatDate, formatPrice } from '../../lib/format';
import Icon from '../ui/Icon';
import { ProductArt } from './BusinessArt';

export function ProductCard({ item, category }) {
  return (
    <article className="card group overflow-hidden transition duration-300 hover:shadow-lift">
      <ProductArt item={item} category={category} className="h-40" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold leading-snug text-navy-900">{item.name}</h3>
          <span
            className={`badge shrink-0 capitalize ${
              item.kind === 'service' ? 'bg-sky-50 text-sky-700' : 'bg-navy-50 text-navy-600'
            }`}
          >
            {item.kind}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-navy-500">
          {item.description || 'Ask the vendor for more details.'}
        </p>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-extrabold text-navy-900">{formatPrice(item.price)}</p>
            <p className="text-[11px] text-navy-400">
              {item.unit}
              {item.durationMins ? ` · ${item.durationMins} min` : ''}
            </p>
          </div>
          {!item.active ? <span className="badge bg-navy-100 text-navy-500">Hidden</span> : null}
        </div>
      </div>
    </article>
  );
}

export function OfferCard({ offer, compact = false }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-amber-50/60 to-white p-5">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-amber-200/40" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className="badge bg-amber-400 text-navy-900">
            <Icon name="tag" size={12} />
            {offer.discountLabel || 'Special offer'}
          </span>
          {offer.validUntil ? (
            <span className="text-[11px] font-semibold text-amber-700">
              Valid till {formatDate(offer.validUntil)}
            </span>
          ) : null}
        </div>
        <h3 className="mt-3 text-base font-bold text-navy-900">{offer.title}</h3>
        {!compact && offer.description ? (
          <p className="mt-1 text-sm leading-relaxed text-navy-600">{offer.description}</p>
        ) : null}
        {offer.code ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-amber-400 bg-white/80 px-3 py-1.5 text-xs font-bold tracking-wider text-amber-800">
            CODE: {offer.code}
          </p>
        ) : null}
      </div>
    </div>
  );
}
