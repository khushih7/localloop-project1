import { Link } from 'react-router-dom';
import { BusinessCover, BusinessLogo } from './BusinessArt';
import Icon from '../ui/Icon';

export default function BusinessCard({ business }) {
  const url = `/business/${business.slug}`;

  return (
    <article className="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to={url} className="block" aria-label={`View ${business.name}`}>
        <BusinessCover business={business} className="h-36">
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
            <span className="badge bg-white/90 text-navy-800 shadow-sm backdrop-blur">
              {business.category}
            </span>
            {business.offerCount > 0 ? (
              <span className="badge bg-amber-400 text-navy-900 shadow-sm">
                <Icon name="tag" size={12} />
                {business.offerCount} offer{business.offerCount > 1 ? 's' : ''}
              </span>
            ) : null}
          </div>
          {business.bookable ? (
            <span className="badge absolute bottom-3 right-4 bg-white/90 text-leaf-700 shadow-sm">
              <Icon name="calendar" size={12} />
              Appointments
            </span>
          ) : null}
        </BusinessCover>
      </Link>

      <div className="relative px-5 pb-5 pt-9">
        <div className="absolute -top-7 left-5">
          <BusinessLogo business={business} size="sm" />
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-navy-900">
              <Link to={url} className="transition hover:text-leaf-700">
                {business.name}
              </Link>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-navy-500">
              <Icon name="mapPin" size={13} className="shrink-0 text-navy-400" />
              <span className="truncate">
                {business.address.area ? `${business.address.area}, ` : ''}
                {business.address.city}
              </span>
            </p>
          </div>
          {business.featured ? (
            <span className="badge shrink-0 bg-leaf-50 text-leaf-700">Featured</span>
          ) : null}
        </div>

        <p className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-navy-500">
          {business.tagline || business.description}
        </p>

        <div className="mt-3 flex items-center gap-4 text-xs font-medium text-navy-400">
          <span className="inline-flex items-center gap-1">
            <Icon name="box" size={13} />
            {business.productCount} item{business.productCount === 1 ? '' : 's'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="eye" size={13} />
            {business.views} views
          </span>
        </div>

        <Link to={url} className="btn-outline btn-sm mt-4 w-full">
          View Business
          <Icon name="arrowRight" size={15} />
        </Link>
      </div>
    </article>
  );
}
