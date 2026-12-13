import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, queryString } from '../lib/api';
import { CATEGORIES, categoryStyle } from '../lib/theme';
import { useToast } from '../context/ToastContext';
import Icon from '../components/ui/Icon';
import BusinessCard from '../components/business/BusinessCard';
import { CardSkeleton, EmptyState } from '../components/ui/Feedback';

const SORTS = [
  { value: 'featured', label: 'Featured first' },
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most viewed' },
  { value: 'name', label: 'Name (A–Z)' },
];

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const location = searchParams.get('location') || '';
  const sort = searchParams.get('sort') || 'featured';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [input, setInput] = useState(q);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locations, setLocations] = useState([]);
  const [counts, setCounts] = useState([]);
  const [totalAll, setTotalAll] = useState(0);

  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/businesses/locations'), api.get('/businesses/categories')])
      .then(([locationData, categoryData]) => {
        if (!active) return;
        setLocations(locationData.locations);
        setCounts(categoryData.categories);
        setTotalAll(categoryData.total);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(
        `/businesses${queryString({
          q,
          category: category === 'All' ? '' : category,
          location,
          sort,
          page,
          limit: 9,
        })}`
      )
      .then((response) => {
        if (!active) return;
        setData(response);
        setError('');
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, category, location, sort, page]);

  const updateParams = (patch, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'All') next.delete(key);
      else next.set(key, String(value));
    });
    if (resetPage) next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    updateParams({ q: input.trim() });
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = Boolean(q || location || category !== 'All');
  const countFor = (name) => counts.find((item) => item.name === name)?.count ?? 0;

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  return (
    <div>
      <section className="border-b border-navy-100 bg-white">
        <div className="container-page py-10 sm:py-12">
          <nav className="flex items-center gap-1.5 text-xs font-medium text-navy-400" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-navy-700">
              Home
            </Link>
            <Icon name="chevronRight" size={13} />
            <span className="text-navy-600">Explore</span>
          </nav>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Explore local businesses
          </h1>
          <p className="mt-2 max-w-2xl text-navy-500">
            {loading && !data.items.length
              ? 'Finding shops, salons and services near you…'
              : `${data.total} ${data.total === 1 ? 'business' : 'businesses'} found${
                  category !== 'All' ? ` in ${category}` : ''
                }${location ? ` around ${location}` : ''}.`}
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400"
              />
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="input pl-11"
                placeholder="Search by shop name, category or area…"
                aria-label="Search businesses"
              />
            </div>
            <div className="relative sm:w-52">
              <Icon
                name="mapPin"
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400"
              />
              <select
                value={location}
                onChange={(event) => updateParams({ location: event.target.value })}
                className="input appearance-none pl-11"
                aria-label="Filter by location"
              >
                <option value="">All locations</option>
                {locations.map((item) => (
                  <option key={item.city} value={item.city}>
                    {item.city} ({item.count})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary btn-md sm:px-6">
              <Icon name="search" size={16} />
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => updateParams({ category: 'All' })}
            className={`chip shrink-0 ${category === 'All' ? 'chip-active' : ''}`}
          >
            <Icon name="grid" size={14} />
            All
            <span className={`text-xs ${category === 'All' ? 'text-white/80' : 'text-navy-400'}`}>
              {totalAll}
            </span>
          </button>
          {CATEGORIES.map((name) => {
            const style = categoryStyle(name);
            const isActive = category === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => updateParams({ category: name })}
                className={`chip shrink-0 ${isActive ? 'chip-active' : ''}`}
              >
                <Icon name={style.icon} size={14} />
                {name}
                <span className={`text-xs ${isActive ? 'text-white/80' : 'text-navy-400'}`}>
                  {countFor(name)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-navy-500">
            {loading ? (
              'Loading businesses…'
            ) : (
              <>
                Showing <span className="font-bold text-navy-900">{data.items.length}</span> of{' '}
                <span className="font-bold text-navy-900">{data.total}</span> results
              </>
            )}
          </p>

          <div className="flex items-center gap-2">
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className="btn btn-ghost btn-sm">
                <Icon name="close" size={14} />
                Clear filters
              </button>
            ) : null}
            <div className="relative">
              <Icon
                name="filter"
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
              />
              <select
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
                className="rounded-full border border-navy-200 bg-white py-2 pl-9 pr-8 text-sm font-medium text-navy-700 focus:border-leaf-400 focus:outline-none focus:ring-2 focus:ring-leaf-100"
                aria-label="Sort businesses"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-5">
          {loading ? (
            <CardSkeleton count={6} />
          ) : error ? (
            <EmptyState
              icon="alert"
              title="We could not load the directory"
              description={error}
              action={
                <button type="button" onClick={() => window.location.reload()} className="btn-primary btn-md">
                  Try again
                </button>
              }
            />
          ) : data.items.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="search"
              title="No businesses match those filters"
              description="Try a different category or a broader location. New businesses join LocalLoop every week."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={clearFilters} className="btn-primary btn-md">
                    Clear filters
                  </button>
                  <Link to="/register-business" className="btn-outline btn-md">
                    List your business
                  </Link>
                </div>
              }
            />
          )}
        </div>

        {!loading && data.pages > 1 ? (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="btn-outline btn-sm"
              aria-label="Previous page"
            >
              <Icon name="chevronLeft" size={15} />
              Prev
            </button>
            {Array.from({ length: data.pages }).map((_, index) => {
              const pageNumber = index + 1;
              if (data.pages > 7 && Math.abs(pageNumber - page) > 2 && pageNumber !== 1 && pageNumber !== data.pages) {
                return pageNumber === 2 || pageNumber === data.pages - 1 ? (
                  <span key={pageNumber} className="px-1 text-navy-300">
                    …
                  </span>
                ) : null;
              }
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  className={`h-9 w-9 rounded-full text-sm font-semibold transition ${
                    pageNumber === page
                      ? 'bg-leaf-500 text-white'
                      : 'border border-navy-200 bg-white text-navy-600 hover:border-leaf-300'
                  }`}
                  aria-current={pageNumber === page ? 'page' : undefined}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.pages}
              className="btn-outline btn-sm"
              aria-label="Next page"
            >
              Next
              <Icon name="chevronRight" size={15} />
            </button>
          </nav>
        ) : null}

        {!loading && !error ? (
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-leaf-200 bg-leaf-50/70 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Run a local business?</h2>
              <p className="mt-1 text-sm text-navy-600">
                Add your shop to the directory, free. You keep every customer relationship.
              </p>
            </div>
            <Link to="/register-business" className="btn-primary btn-md shrink-0">
              Register your business
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  );
}
