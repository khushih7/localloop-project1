import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="rounded-3xl bg-leaf-50 p-4 text-leaf-600">
        <Icon name="mapPin" size={36} />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-leaf-600">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy-900 sm:text-4xl">
        This corner of the neighbourhood is empty
      </h1>
      <p className="mt-3 max-w-md text-navy-500">
        The page you are looking for may have moved. Head back to the directory and keep exploring
        local businesses.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/explore" className="btn-primary btn-md">
          Explore businesses
          <Icon name="arrowRight" size={16} />
        </Link>
        <Link to="/" className="btn-outline btn-md">
          Back to home
        </Link>
      </div>
    </div>
  );
}
