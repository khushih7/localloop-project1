import Icon from '../ui/Icon';
import { artFor, categoryImage, initials } from '../../lib/theme';

const dotPattern = {
  backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
  backgroundSize: '16px 16px',
};

export function BusinessCover({ business, className = 'h-40', children }) {
  const art = artFor(business?.slug || business?.name, business?.category);
  const cover = business?.coverUrl || categoryImage(business?.category);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={cover ? undefined : { backgroundImage: `linear-gradient(135deg, ${art.from}, ${art.to})` }}
    >
      {cover ? (
        <>
          <img
            src={cover}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
          />
          {/* A light colour wash keeps two shops in the same category distinct. */}
          <div
            className="absolute inset-0 opacity-30 mix-blend-multiply"
            style={{ backgroundImage: `linear-gradient(135deg, ${art.from}, ${art.to})` }}
          />
        </>
      ) : (
        <>
          <div className="absolute inset-0 opacity-25" style={dotPattern} />
          <div className="absolute -right-6 -top-8 text-white/25">
            <Icon name={art.icon} size={148} strokeWidth={1} />
          </div>
          <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full border border-white/25" />
          <div className="absolute -bottom-4 left-16 h-16 w-16 rounded-full border border-white/15" />
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 via-navy-950/5 to-transparent" />
      {children}
    </div>
  );
}

const LOGO_SIZES = {
  sm: 'h-11 w-11 rounded-xl text-sm',
  md: 'h-14 w-14 rounded-2xl text-lg',
  lg: 'h-20 w-20 rounded-3xl text-2xl',
};

export function BusinessLogo({ business, size = 'md', className = '' }) {
  const art = artFor(business?.slug || business?.name, business?.category);
  const sizeClass = LOGO_SIZES[size] || LOGO_SIZES.md;

  if (business?.logoUrl) {
    return (
      <img
        src={business.logoUrl}
        alt={`${business.name} logo`}
        className={`${sizeClass} shrink-0 bg-white object-cover ring-2 ring-white shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-extrabold text-white ring-2 ring-white shadow-sm ${sizeClass} ${className}`}
      style={{ backgroundImage: `linear-gradient(135deg, ${art.from}, ${art.to})` }}
      aria-hidden="true"
    >
      {initials(business?.name || 'LL')}
    </div>
  );
}

export function ProductArt({ item, category, className = 'h-40' }) {
  const art = artFor(item?.name || '', category);
  const photo = item?.imageUrl || categoryImage(category);

  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-navy-100 ${className}`}>
        <img
          src={photo}
          alt={item?.name || category}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-navy-950/0 to-transparent" />
        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
          <Icon name={art.icon} size={11} />
          {category}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundImage: `linear-gradient(140deg, ${art.from}, ${art.to})` }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 opacity-20" style={dotPattern} />
      <Icon name={art.icon} size={46} strokeWidth={1.2} className="relative text-white/85" />
      <span className="absolute bottom-2.5 left-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
        {category}
      </span>
    </div>
  );
}
