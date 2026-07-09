import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import anime from 'animejs/lib/anime.es.js';

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/vendors')
      .then(res => {
        setVendors(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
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

      if (vendors.length > 0) {
        tl.add({
          targets: '.vendor-card',
          translateY: [50, 0],
          rotateX: [10, 0],
          opacity: [0, 1],
          delay: anime.stagger(100),
          duration: 1000
        }, '-=800');
      }
    }
  }, [loading, vendors]);

  if (loading) return <div className="container mt-8">Loading vendors...</div>;

  return (
    <div className="container mt-8">
      <h1 className="mb-6 page-title" style={{ opacity: 0 }}>Local GYC Vendors</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {vendors.map(v => (
          <Link to={`/vendors/${v._id}`} key={v._id} className="vendor-card" style={{ display: 'block', perspective: '1000px', opacity: 0 }}>
            <div className="card h-full flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3>{v.businessName}</h3>
                  <span className={`badge ${v.isOpen ? 'open' : 'closed'}`}>
                    {v.isOpen ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
                <p className="text-sm text-gray mb-2">{v.category}</p>
                <p>{v.description}</p>
              </div>
              <div className="mt-4 pt-4 text-sm text-gray" style={{ borderTop: '1px solid var(--color-gray-light)' }}>
                📍 {v.locationNote}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
