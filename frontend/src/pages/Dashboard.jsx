import React, { useEffect, useState } from 'react';
import api from '../api/client';
import socket from '../socket';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';

const STATUSES = ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

export default function Dashboard() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    socket.connect();
    
    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchData = async () => {
    try {
      // Need vendor ID first. We fetch vendor profile via a custom route or from user profile if we had it.
      // Let's get vendor by hitting a route. Since we don't have a /vendors/me, we can just get orders 
      // which uses token to get vendor orders.
      const ordersRes = await api.get('/orders/vendor');
      setOrders(ordersRes.data);
      
      // Get vendor profile 
      const profileRes = await api.get('/vendors'); 
      const myVendor = profileRes.data.find(v => v.owner === user.userId);
      setVendor(myVendor);
      
      if (myVendor) {
        socket.emit('joinVendor', myVendor._id);
      }
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleNewOrder = (order) => {
      // Refresh to get populated customer info, or just add it
      fetchData(); 
    };
    
    socket.on('newOrder', handleNewOrder);
    return () => {
      socket.off('newOrder', handleNewOrder);
    };
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const toggleOpen = async () => {
    try {
      const res = await api.patch('/vendors/status', { isOpen: !vendor.isOpen });
      setVendor(res.data);
    } catch (err) {
      alert('Failed to toggle status');
    }
  };

  useEffect(() => {
    if (!loading && orders.length > 0) {
      gsap.fromTo(".dashboard-order-card",
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" }
      );
    }
  }, [loading, orders]);

  if (loading) return <div className="container mt-8">Loading dashboard...</div>;
  if (!vendor) return <div className="container mt-8">Vendor profile not found. Please contact Admin.</div>;

  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const pastOrders = orders.filter(o => ['delivered', 'cancelled'].includes(o.status));

  return (
    <div className="container mt-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1>Vendor Dashboard</h1>
          <p className="text-gray">{vendor.businessName}</p>
        </div>
        <button 
          className={`btn-primary`} 
          style={{ backgroundColor: vendor.isOpen ? 'var(--color-primary)' : 'var(--color-gray)' }}
          onClick={toggleOpen}
        >
          {vendor.isOpen ? 'Stop Accepting Orders' : 'Start Accepting Orders'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div>
          <h2 className="mb-4">Active Orders ({activeOrders.length})</h2>
          {activeOrders.length === 0 ? (
            <p className="text-gray">No active orders right now.</p>
          ) : (
            <div className="flex-col gap-4">
              {activeOrders.map(order => (
                <div key={order._id} className="card dashboard-order-card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
                  <div className="flex justify-between mb-4">
                    <div>
                      <h3 style={{ margin: 0 }}>{order.customer?.name || 'Customer'}</h3>
                      <p className="text-sm text-gray">{order.customer?.phone}</p>
                      <p className="text-sm">📍 {order.deliveryNotes || order.customer?.address}</p>
                    </div>
                    <div className="text-right">
                      <h3 style={{ margin: 0 }}>₹{order.total}</h3>
                      <p className="text-sm text-gray">{new Date(order.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  
                  <div className="mb-4 bg-gray-50 p-2 rounded">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm mb-1">
                        <span>{item.quantity}x {item.name}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Status:</span>
                    <select 
                      value={order.status} 
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <h2 className="mb-4">Summary</h2>
          <div className="card mb-6">
            <h3 className="mb-2">Today's Stats</h3>
            <div className="flex justify-between mb-2">
              <span className="text-gray">Completed Orders</span>
              <span className="font-bold">{pastOrders.filter(o => o.status === 'delivered').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray">Revenue</span>
              <span className="font-bold">₹{pastOrders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
