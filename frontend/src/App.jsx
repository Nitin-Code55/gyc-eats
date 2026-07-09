import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Vendors from './pages/Vendors';
import VendorDetail from './pages/VendorDetail';
import OrderTracking from './pages/OrderTracking';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import { ShoppingBag, User } from 'lucide-react';
import { useCart } from './context/CartContext';

function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <span style={{ fontSize: '24px' }}>🍽️</span> GYC Eats
      </Link>
      <div className="nav-links">
        <Link to="/vendors">Order Food</Link>
        {user ? (
          <>
            {user.role === 'vendor' && <Link to="/dashboard">Dashboard</Link>}
            {user.role === 'admin' && <Link to="/admin">Admin</Link>}
            {user.role === 'customer' && <Link to="/orders">My Orders</Link>}
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              Logout
            </button>
            <div style={{ position: 'relative' }}>
              <ShoppingBag size={24} color="var(--color-primary)" />
              {totalItems > 0 && (
                <span style={{
                  position: 'absolute', top: -8, right: -8, 
                  backgroundColor: 'var(--color-primary)', color: 'white', 
                  borderRadius: '50%', width: '20px', height: '20px', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px'
                }}>
                  {totalItems}
                </span>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Login</Link>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/vendors/:id" element={<VendorDetail />} />
        <Route path="/orders" element={<OrderTracking />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </div>
  );
}

export default App;
