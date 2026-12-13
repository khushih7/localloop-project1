import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import BusinessCard from '../components/business/BusinessCard';
import Icon from '../components/ui/Icon';
import { CardSkeleton, EmptyState } from '../components/ui/Feedback';

export default function Favorites() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/favorites')
      .then((data) => {
        if (active) setItems(data.items);
      })
      .catch((error) => {
        if (active) toast.error(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Your favourites</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Saved businesses</h1>
          <p className="mt-2 text-navy-500">
            {loading
              ? 'Loading your saved shops…'
              : `${items.length} business${items.length === 1 ? '' : 'es'} saved for next time.`}
          </p>
        </div>
        <Link to="/account" className="btn-outline btn-md">
          <Icon name="user" size={16} />
          My account
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={3} />
        ) : items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="heart"
            title="Nothing saved yet"
            description="When you find a shop you like, tap “Save business” on its storefront and it will show up here."
            action={
              <Link to="/explore" className="btn-primary btn-md">
                Explore businesses
                <Icon name="arrowRight" size={16} />
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
