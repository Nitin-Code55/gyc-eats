import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import anime from 'animejs/lib/anime.es.js';
import api from '../api/client';
import socket from '../socket';

const STATUS_MAP = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

export default function OrderTracking() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();

    socket.connect();
    
    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/customer');
      setOrders(res.data);
      setLoading(false);
      
      // Join socket rooms for active orders
      res.data.forEach(order => {
        if (!['delivered', 'cancelled'].includes(order.status)) {
          socket.emit('joinOrder', order._id);
        }
      });
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleStatusChange = (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? { ...o, status: updatedOrder.status } : o));
    };

    socket.on('orderStatusChanged', handleStatusChange);
    return () => {
      socket.off('orderStatusChanged', handleStatusChange);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      const tl = anime.timeline({
        easing: 'spring(1, 80, 10, 0)',
      });
      
      tl.add({
        targets: '.page-title',
        translateY: [50, 0],
        opacity: [0, 1],
        duration: 1000
      });

      if (orders.length > 0) {
        tl.add({
          targets: '.order-card',
          translateY: [80, 0],
          opacity: [0, 1],
          delay: anime.stagger(150),
          duration: 1000
        }, '-=800');
      } else {
        tl.add({
          targets: '.no-orders-text',
          translateY: [30, 0],
          opacity: [0, 1],
          duration: 1000
        }, '-=800');
      }
    }
  }, [loading, orders]);

  if (loading) return <div className="container mt-8">Loading orders...</div>;

  return (
    <div className="container mt-8" style={{ maxWidth: '800px' }}>
      <h1 className="mb-6 page-title" style={{ opacity: 0 }}>My Orders</h1>
      {orders.length === 0 ? (
        <p className="no-orders-text" style={{ opacity: 0 }}>No orders yet.</p>
      ) : (
        <div className="flex-col gap-6">
          {orders.map(order => (
            <div key={order._id} className="card order-card" style={{ opacity: 0 }}>
              <div className="flex justify-between items-center mb-4 pb-4" style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{order.vendor.businessName}</h3>
                  <p className="text-sm text-gray">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="badge" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
                    {STATUS_MAP[order.status]}
                  </span>
                  <h3 className="mt-2" style={{ margin: 0 }}>₹{order.total}</h3>
                </div>
              </div>
              
              <div className="mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm mb-1">
                    <span>{item.quantity}x {item.name}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              
              {!['delivered', 'cancelled'].includes(order.status) && (
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-gray-light)' }}>
                  <p className="text-sm text-gray text-center mb-2">Live Tracking (Listening via Socket.io)</p>
                  <div className="flex justify-between" style={{ position: 'relative' }}>
                    {['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'].map((s, idx) => {
                      const statusKeys = Object.keys(STATUS_MAP).filter(k => k !== 'cancelled');
                      const currentIndex = statusKeys.indexOf(order.status);
                      const isComplete = idx <= currentIndex;
                      
                      return (
                        <div key={s} style={{ 
                          width: '20px', height: '20px', borderRadius: '50%', 
                          backgroundColor: isComplete ? 'var(--color-primary)' : 'var(--color-gray-light)',
                          zIndex: 1
                        }} title={STATUS_MAP[s]} />
                      )
                    })}
                    {/* Line behind circles */}
                    <div style={{
                      position: 'absolute', top: '9px', left: '10px', right: '10px', height: '2px',
                      backgroundColor: 'var(--color-gray-light)', zIndex: 0
                    }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
