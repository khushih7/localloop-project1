import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { fullAddress, mapsLink } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Icon from '../components/ui/Icon';
import { BusinessCover, BusinessLogo } from '../components/business/BusinessArt';
import { OfferCard, ProductCard } from '../components/business/ProductCard';
import EnquiryModal from '../components/business/EnquiryModal';
import AppointmentModal from '../components/business/AppointmentModal';
import QRCard from '../components/business/QRCard';
import { EmptyState, PageLoader } from '../components/ui/Feedback';

export default function Storefront() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setTab('all');
    api
      .get(`/businesses/${slug}`)
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const business = data?.business;
  const products = data?.products || [];
  const offers = data?.offers || [];

  const services = useMemo(() => products.filter((item) => item.kind === 'service'), [products]);
  const goods = useMemo(() => products.filter((item) => item.kind === 'product'), [products]);
  const bookableItems = services.length ? services : products;

  const toggleFavorite = async () => {
    if (!user) {
      toast.info('Sign in to save businesses.');
      navigate(`/login?redirect=${encodeURIComponent(`/business/${slug}`)}`);
      return;
    }
    setSaving(true);
    try {
      const response = await api.post(`/businesses/${business.id}/favorite`);
      setData((current) => ({
        ...current,
        business: {
          ...current.business,
          isFavorite: response.favorited,
          savedBy: response.savedBy,
        },
      }));
      toast.success(response.message);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const shareStorefront = async () => {
    const url = `${window.location.origin}/business/${business.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: business.name,
          text: business.tagline || `Visit ${business.name} on LocalLoop`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Storefront link copied to clipboard.');
      }
    } catch {
      /* the user dismissed the share sheet */
    }
  };

  if (loading) return <PageLoader label="Opening storefront…" />;

  if (error || !business) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon="store"
          title="Storefront not found"
          description={error || 'This business may have moved or closed.'}
          action={
            <Link to="/explore" className="btn-primary btn-md">
              Back to explore
            </Link>
          }
        />
      </div>
    );
  }

  const visibleProducts =
    tab === 'all' ? products : products.filter((item) => item.kind === tab);

  const TABS = [
    { key: 'all', label: `All (${products.length})` },
    { key: 'product', label: `Products (${goods.length})` },
    { key: 'service', label: `Services (${services.length})` },
  ];

  return (
    <div className="pb-16">
      <BusinessCover business={business} className="h-52 sm:h-64">
        <div className="container-page absolute inset-x-0 top-0 pt-5">
          <nav
            className="flex items-center gap-1.5 text-xs font-medium text-white/70"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Icon name="chevronRight" size={13} />
            <Link to="/explore" className="hover:text-white">
              Explore
            </Link>
            <Icon name="chevronRight" size={13} />
            <span className="truncate text-white">{business.name}</span>
          </nav>
        </div>
        <div className="absolute inset-x-0 bottom-4">
          <div className="container-page flex flex-wrap gap-2">
            <span className="badge bg-white/90 text-navy-800">{business.category}</span>
            {business.verified ? (
              <span className="badge bg-leaf-500 text-white">
                <Icon name="checkCircle" size={12} />
                Verified local
              </span>
            ) : null}
            {business.bookable ? (
              <span className="badge bg-navy-900/85 text-white">
                <Icon name="calendar" size={12} />
                Takes appointments
              </span>
            ) : null}
          </div>
        </div>
      </BusinessCover>

      <div className="container-page">
        <div className="card relative -mt-12 overflow-visible p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row">
              <BusinessLogo business={business} size="lg" className="-mt-14 sm:-mt-16" />
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                  {business.name}
                </h1>
                <p className="mt-1 text-sm text-navy-500">{business.tagline}</p>
                <div className="mt-3 grid gap-1.5 text-sm text-navy-600 sm:grid-cols-2">
                  <span className="flex items-start gap-1.5">
                    <Icon name="mapPin" size={15} className="mt-0.5 shrink-0 text-navy-400" />
                    {fullAddress(business.address)}
                  </span>
                  <a
                    href={`tel:${business.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-1.5 transition hover:text-leaf-700"
                  >
                    <Icon name="phone" size={15} className="text-navy-400" />
                    {business.phone}
                  </a>
                  <span className="flex items-center gap-1.5">
                    <Icon name="clock" size={15} className="text-navy-400" />
                    {business.openingHours}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Icon name="eye" size={15} className="text-navy-400" />
                    {business.views} profile views
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="btn-primary btn-md"
              >
                <Icon name="message" size={16} />
                Contact Vendor
              </button>
              {business.bookable ? (
                <button
                  type="button"
                  onClick={() => setAppointmentOpen(true)}
                  className="btn-dark btn-md"
                >
                  <Icon name="calendar" size={16} />
                  Book Appointment
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy-100 pt-4">
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={saving}
              className={business.isFavorite ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
            >
              <Icon name="heart" size={15} filled={business.isFavorite} />
              {business.isFavorite ? 'Saved' : 'Save business'}
              <span className="text-xs opacity-70">{business.savedBy}</span>
            </button>
            <button type="button" onClick={shareStorefront} className="btn-outline btn-sm">
              <Icon name="share" size={15} />
              Share
            </button>
            <a
              href={mapsLink(business.address)}
              target="_blank"
              rel="noreferrer"
              className="btn-outline btn-sm"
            >
              <Icon name="mapPin" size={15} />
              Directions
            </a>
            {business.email ? (
              <a href={`mailto:${business.email}`} className="btn-ghost btn-sm">
                <Icon name="mail" size={15} />
                Email
              </a>
            ) : null}
            {business.isOwner ? (
              <Link to="/vendor" className="btn-dark btn-sm sm:ml-auto">
                <Icon name="dashboard" size={15} />
                Manage business
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="container-page mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-10">
          {offers.length ? (
            <section>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900">
                  <Icon name="tag" size={20} className="text-amber-500" />
                  Special offers
                </h2>
                <span className="text-xs font-semibold text-navy-400">
                  {offers.length} running
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {offers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} />
                ))}
              </div>
            </section>
          ) : business.isOwner ? (
            <section className="rounded-2xl border border-dashed border-navy-200 bg-white p-5">
              <p className="text-sm font-bold text-navy-900">No offers running</p>
              <p className="mt-1 text-sm text-navy-500">
                Publish a special offer and it appears right here on your storefront.
              </p>
              <Link to="/vendor/offers" className="btn-outline btn-sm mt-3">
                <Icon name="plus" size={14} />
                Create an offer
              </Link>
            </section>
          ) : null}

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-navy-900">Products &amp; services</h2>
                <p className="mt-1 text-sm text-navy-500">
                  {products.length} item{products.length === 1 ? '' : 's'} listed by {business.name}
                </p>
              </div>
              <div className="flex gap-1 rounded-full border border-navy-200 bg-white p-1">
                {TABS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      tab === item.key
                        ? 'bg-navy-900 text-white'
                        : 'text-navy-600 hover:bg-navy-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleProducts.length ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((item) => (
                  <ProductCard key={item.id} item={item} category={business.category} />
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon="box"
                  title="Nothing listed here yet"
                  description={
                    business.isOwner
                      ? 'Add your first product or service from the dashboard — it will show up on this page.'
                      : 'This vendor has not listed items in this section yet. Send an enquiry to ask what is available.'
                  }
                  action={
                    business.isOwner ? (
                      <Link to="/vendor/products" className="btn-primary btn-md">
                        Add products
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEnquiryOpen(true)}
                        className="btn-outline btn-md"
                      >
                        Ask the vendor
                      </button>
                    )
                  }
                />
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy-900">About {business.name}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy-600">
              {business.description}
            </p>
            {business.tags?.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {business.tags.map((tag) => (
                  <span key={tag} className="badge bg-navy-50 text-navy-600">
                    <Icon name="tag" size={11} />
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <dl className="mt-6 grid gap-4 rounded-2xl border border-navy-100 bg-white p-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  Address
                </dt>
                <dd className="mt-1 text-sm text-navy-700">{fullAddress(business.address)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  Opening hours
                </dt>
                <dd className="mt-1 text-sm text-navy-700">{business.openingHours}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  Phone
                </dt>
                <dd className="mt-1 text-sm text-navy-700">
                  <a href={`tel:${business.phone.replace(/\s/g, '')}`} className="hover:text-leaf-700">
                    {business.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  {business.website ? 'Website' : 'Email'}
                </dt>
                <dd className="mt-1 truncate text-sm text-navy-700">
                  {business.website ? (
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-leaf-700"
                    >
                      {business.website}
                      <Icon name="external" size={13} />
                    </a>
                  ) : (
                    <a href={`mailto:${business.email}`} className="hover:text-leaf-700">
                      {business.email || 'Not shared'}
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="text-sm font-bold text-navy-900">Visit or call</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-start gap-2 text-navy-600">
                <Icon name="mapPin" size={16} className="mt-0.5 shrink-0 text-navy-400" />
                <span>{fullAddress(business.address)}</span>
              </p>
              <a
                href={`tel:${business.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-2 text-navy-600 transition hover:text-leaf-700"
              >
                <Icon name="phone" size={16} className="text-navy-400" />
                {business.phone}
              </a>
              {business.email ? (
                <a
                  href={`mailto:${business.email}`}
                  className="flex items-center gap-2 break-all text-navy-600 transition hover:text-leaf-700"
                >
                  <Icon name="mail" size={16} className="shrink-0 text-navy-400" />
                  {business.email}
                </a>
              ) : null}
              <p className="flex items-start gap-2 text-navy-600">
                <Icon name="clock" size={16} className="mt-0.5 shrink-0 text-navy-400" />
                <span>{business.openingHours}</span>
              </p>
            </div>
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="btn-primary btn-sm w-full"
              >
                <Icon name="message" size={15} />
                Send an enquiry
              </button>
              {business.bookable ? (
                <button
                  type="button"
                  onClick={() => setAppointmentOpen(true)}
                  className="btn-outline btn-sm w-full"
                >
                  <Icon name="calendar" size={15} />
                  Book appointment
                </button>
              ) : null}
            </div>
          </div>

          <QRCard business={business} />

          <div className="rounded-2xl bg-navy-900 p-5 text-white">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Icon name="leaf" size={16} className="text-leaf-300" />
              Why shop local?
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-navy-200">
              <li className="flex gap-2">
                <Icon name="check" size={14} className="mt-0.5 shrink-0 text-leaf-300" />
                Every rupee stays in your neighbourhood.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={14} className="mt-0.5 shrink-0 text-leaf-300" />
                Talk to the person who actually runs the shop.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={14} className="mt-0.5 shrink-0 text-leaf-300" />
                No delivery fees, no minimum order.
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        business={business}
      />
      {business.bookable ? (
        <AppointmentModal
          open={appointmentOpen}
          onClose={() => setAppointmentOpen(false)}
          business={business}
          services={bookableItems}
        />
      ) : null}
    </div>
  );
}
