import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ParkingProvider } from './context/ParkingContext.jsx';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';

import LandingPage from './pages/LandingPage.jsx';
import ParkingDetailsPage from './pages/ParkingDetailsPage.jsx';
import BookingCheckoutPage from './pages/BookingCheckoutPage.jsx';
import BookingConfirmationPage from './pages/BookingConfirmationPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import StatusPage from './pages/StatusPage.jsx';

function App() {
  return (
    <AuthProvider>
      <ParkingProvider>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0a0f1e', color: '#f9fafb' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/parking/:id" element={<ParkingDetailsPage />} />
              <Route path="/checkout/:id" element={<BookingCheckoutPage />} />
              <Route path="/confirmation/:id" element={<BookingConfirmationPage />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/status" element={<StatusPage />} />
              <Route path="*" element={<LandingPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </ParkingProvider>
    </AuthProvider>
  );
}

export default App;
