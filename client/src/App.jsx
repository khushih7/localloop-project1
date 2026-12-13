import { Route, Routes } from 'react-router-dom';
import Layout, { ProtectedRoute } from './components/layout/Layout';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Storefront from './pages/Storefront';
import Login from './pages/Login';
import Register from './pages/Register';
import RegisterBusiness from './pages/RegisterBusiness';
import About from './pages/About';
import Contact from './pages/Contact';
import Account from './pages/Account';
import Favorites from './pages/Favorites';
import NotFound from './pages/NotFound';
import VendorLayout from './pages/vendor/VendorLayout';
import VendorOverview from './pages/vendor/VendorOverview';
import VendorProducts from './pages/vendor/VendorProducts';
import VendorOffers from './pages/vendor/VendorOffers';
import VendorEnquiries from './pages/vendor/VendorEnquiries';
import VendorAppointments from './pages/vendor/VendorAppointments';
import VendorProfile from './pages/vendor/VendorProfile';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="business/:slug" element={<Storefront />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="register-business" element={<RegisterBusiness />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />

        <Route element={<ProtectedRoute role="customer" />}>
          <Route path="account" element={<Account />} />
          <Route path="favorites" element={<Favorites />} />
        </Route>

        <Route element={<ProtectedRoute role="vendor" />}>
          <Route path="vendor" element={<VendorLayout />}>
            <Route index element={<VendorOverview />} />
            <Route path="products" element={<VendorProducts />} />
            <Route path="offers" element={<VendorOffers />} />
            <Route path="enquiries" element={<VendorEnquiries />} />
            <Route path="appointments" element={<VendorAppointments />} />
            <Route path="profile" element={<VendorProfile />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
