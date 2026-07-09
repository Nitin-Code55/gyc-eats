import React, { useEffect, useState } from 'react';
import api from '../api/client';
import gsap from 'gsap';

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/orders/all'),
      api.get('/vendors')
    ]).then(([ordersRes, vendorsRes]) => {
      setOrders(ordersRes.data);
      setVendors(vendorsRes.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!loading && (orders.length > 0 || vendors.length > 0)) {
      gsap.fromTo(".admin-card",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" }
      );
    }
  }, [loading, orders, vendors]);

  if (loading) return <div className="container mt-8">Loading admin panel...</div>;

  return (
    <div className="container mt-8">
      <h1 className="mb-8">Admin Panel</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div>
          <h2 className="mb-4">Platform Stats</h2>
          <div className="card mb-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', textAlign: 'center' }}>
            <div>
              <p className="text-gray mb-1">Total Orders</p>
              <h3>{orders.length}</h3>
            </div>
            <div>
              <p className="text-gray mb-1">Active Vendors</p>
              <h3>{vendors.filter(v => v.isOpen).length} / {vendors.length}</h3>
            </div>
          </div>
          
          <h2 className="mb-4">Vendors</h2>
          <div className="flex-col gap-4">
            {vendors.map(v => (
              <div key={v._id} className="card admin-card flex justify-between items-center">
                <div>
                  <h3 style={{ margin: 0 }}>{v.businessName}</h3>
                  <p className="text-sm text-gray">{v.category}</p>
                </div>
                <span className={`badge ${v.isOpen ? 'open' : 'closed'}`}>
                  {v.isOpen ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4">Recent Orders Log</h2>
          <div className="flex-col gap-4">
            {orders.slice(0, 10).map(order => (
              <div key={order._id} className="card admin-card text-sm">
                <div className="flex justify-between mb-2">
                  <span className="font-bold">{order.vendor?.businessName}</span>
                  <span>₹{order.total}</span>
                </div>
                <div className="flex justify-between text-gray">
                  <span>Customer: {order.customer?.name}</span>
                  <span>{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
