import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cart, addItem, removeItem, total, currentVendor, clearCart } = useCart();
  const { user } = useAuth();
  
  const [deliveryNotes, setDeliveryNotes] = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/vendors/${id}`),
      api.get(`/menu/${id}`)
    ]).then(([vendorRes, menuRes]) => {
      setVendor(vendorRes.data);
      setMenu(menuRes.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!loading && menu.length > 0) {
      gsap.fromTo(".menu-item-card",
        { y: 30, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" }
      );
    }
  }, [loading, menu]);

  const handleCheckout = async () => {
    if (!user) {
      alert('Please login to place an order');
      navigate('/login');
      return;
    }
    
    try {
      const res = await api.post('/orders', {
        vendorId: id,
        items: cart,
        total,
        deliveryNotes
      });
      clearCart();
      navigate('/orders');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to place order');
    }
  };

  if (loading) return <div className="container mt-8">Loading menu...</div>;
  if (!vendor) return <div className="container mt-8">Vendor not found</div>;

  return (
    <div className="container mt-8" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
      <div>
        <div className="mb-8">
          <h1 className="mb-2">{vendor.businessName}</h1>
          <p className="text-gray">{vendor.description}</p>
          <div className="mt-2">
            <span className={`badge ${vendor.isOpen ? 'open' : 'closed'}`}>
              {vendor.isOpen ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
        </div>

        <h2 className="mb-4">Menu</h2>
        <div className="flex-col gap-4">
          {menu.map(item => (
            <div key={item._id} className="card menu-item-card flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${item.isVeg ? 'veg' : 'non-veg'}`}>
                    {item.isVeg ? 'VEG' : 'NON-VEG'}
                  </span>
                  <h3 style={{ margin: 0 }}>{item.name}</h3>
                </div>
                <p className="text-sm text-gray mt-1">{item.description}</p>
                <p className="font-bold mt-2">₹{item.price}</p>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => addItem(item, vendor._id)}
                  disabled={!vendor.isOpen || !item.available}
                  className="btn-secondary"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: 'sticky', top: '90px', height: 'fit-content' }}>
        <div className="card">
          <h2 className="mb-4">Your Cart</h2>
          {cart.length === 0 ? (
            <p className="text-gray text-center my-8">Cart is empty</p>
          ) : currentVendor !== vendor._id ? (
            <p className="text-gray text-center my-8">You have items from another vendor in your cart.</p>
          ) : (
            <>
              <div className="flex-col gap-4 mb-6">
                {cart.map(item => (
                  <div key={item.menuItem} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray">₹{item.price} x {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => removeItem(item.menuItem)} style={{ padding: '4px 8px' }}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => addItem(item, vendor._id)} style={{ padding: '4px 8px' }}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mb-6">
                <label className="text-sm font-medium">Delivery Notes</label>
                <textarea 
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="E.g. Tower C, Flat 404, leave at door"
                  className="mt-2"
                  rows="2"
                />
              </div>
              
              <div className="flex justify-between items-center border-t pt-4 mb-6" style={{ borderTop: '1px solid var(--color-gray-light)' }}>
                <h3>Total</h3>
                <h3>₹{total}</h3>
              </div>
              
              <button 
                className="btn-primary w-full"
                onClick={handleCheckout}
                disabled={!vendor.isOpen}
              >
                Checkout (COD)
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
