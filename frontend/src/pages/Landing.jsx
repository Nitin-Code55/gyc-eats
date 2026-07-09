import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import anime from 'animejs/lib/anime.es.js';
import { Utensils, MapPin, Clock, ShieldCheck, Heart, Loader2 } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';


gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const heroSectionRef = useRef(null);
  const metadataRef = useRef(null);
  const transitionRef = useRef(null);
  const galleryRef = useRef(null);
  const [loadingOrder, setLoadingOrder] = React.useState(false);
  const navigate = useNavigate();
  const { addItem } = useCart();

  const handleOrderNow = async () => {
    try {
      setLoadingOrder(true);
      // Search for the Spicy Paneer Tikka item
      const res = await api.get('/menu/search/query?q=Spicy+Paneer+Tikka');
      if (res.data && res.data.length > 0) {
        const item = res.data[0];
        // Add to cart
        addItem(item, item.vendor);
        // Redirect to vendor detail checkout page
        navigate(`/vendors/${item.vendor}`);
      } else {
        alert('Item currently unavailable or not found.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to process quick order.');
    } finally {
      setLoadingOrder(false);
    }
  };

  useEffect(() => {
    // High-fidelity Anime.js Entrance Animation
    const loadTl = anime.timeline({
      easing: 'spring(1, 80, 12, 0)',
    });
    loadTl.add({
      targets: '.massive-bg-text',
      scale: [1.1, 1],
      opacity: [0, 0.9],
      duration: 1500
    })
    .add({
      targets: '.bg-letter',
      translateY: [150, 0],
      opacity: [0, 1],
      rotateX: [-90, 0],
      delay: anime.stagger(100),
    }, '-=1500')
    .add({
      targets: '.hero-text-stagger',
      translateY: [50, 0],
      opacity: [0, 1],
      delay: anime.stagger(150),
    }, '-=1000')
    .add({
      targets: '.hero-floating-item',
      scale: [0.8, 1],
      opacity: [0, 1],
      rotate: [-15, -5],
      duration: 1000,
      easing: 'easeOutElastic(1, .5)',
    }, '-=1200');    // Massive background text parallax
    gsap.to(".massive-bg-parallax", {
      yPercent: -20,
      scrollTrigger: {
        trigger: heroSectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });

    // Circular elements reveal
    gsap.fromTo(".circle-stat",
      { scale: 0, opacity: 0, rotation: -45 },
      {
        scale: 1, opacity: 1, rotation: 0, duration: 1, stagger: 0.2, ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: metadataRef.current,
          start: "top 70%"
        }
      }
    );

    // Transition block reveal
    gsap.fromTo(".transition-text",
      { x: -100, opacity: 0 },
      { x: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: {
          trigger: transitionRef.current,
          start: "top 60%"
        }
      }
    );

    // Gallery columns reveal
    gsap.fromTo(".gallery-col",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "power3.out",
        scrollTrigger: {
          trigger: galleryRef.current,
          start: "top 70%"
        }
      }
    );

  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', backgroundColor: 'var(--color-bg)' }}>
      
      {/* Hero Section */}
      <section ref={heroSectionRef} style={{ position: 'relative', height: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-bg)' }}>
        
        {/* Massive Text (Now in front) */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '100%', textAlign: 'center', zIndex: 5, pointerEvents: 'none' }}>
          <div className="massive-bg-parallax">
            <div className="massive-bg-text" style={{ opacity: 0.9 }}>
              <h1 style={{ fontSize: '28vw', lineHeight: '0.8', margin: 0, color: 'var(--color-text)', whiteSpace: 'nowrap', opacity: 1, letterSpacing: '-5px', mixBlendMode: 'difference', color: '#fff' }}>
                <span className="bg-letter" style={{ display: 'inline-block' }}>E</span>
                <span className="bg-letter" style={{ display: 'inline-block' }}>A</span>
                <span className="bg-letter" style={{ display: 'inline-block' }}>T</span>
                <span className="bg-letter" style={{ display: 'inline-block' }}>S</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Floating Doodles (SVG shapes) */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
          <svg style={{ position: 'absolute', top: '20%', left: '15%', width: '100px', height: '100px', opacity: 0.8 }} viewBox="0 0 100 100">
            <path className="doodle-shape" d="M20,50 Q40,20 60,50 T90,50" fill="none" stroke="var(--color-primary)" strokeWidth="4" strokeLinecap="round" />
            <circle className="doodle-shape" cx="30" cy="20" r="4" fill="var(--color-primary)" />
          </svg>
          <svg style={{ position: 'absolute', bottom: '25%', right: '15%', width: '80px', height: '80px', opacity: 0.8 }} viewBox="0 0 100 100">
            <path className="doodle-shape" d="M10,10 L30,30 M30,10 L10,30" stroke="var(--color-text)" strokeWidth="6" strokeLinecap="round" />
            <circle className="doodle-shape" cx="60" cy="60" r="15" fill="none" stroke="var(--color-text)" strokeWidth="4" />
          </svg>
          <svg style={{ position: 'absolute', top: '30%', right: '25%', width: '60px', height: '60px', opacity: 0.8 }} viewBox="0 0 100 100">
            <circle className="doodle-shape" cx="50" cy="50" r="30" fill="var(--color-primary)" opacity="0.2" />
          </svg>
          <svg style={{ position: 'absolute', bottom: '20%', left: '25%', width: '120px', height: '120px', opacity: 0.8 }} viewBox="0 0 100 100">
            <path className="doodle-shape" d="M20,80 Q50,40 80,80" fill="none" stroke="var(--color-primary)" strokeWidth="5" strokeDasharray="10, 10" />
          </svg>
        </div>

        {/* Central Floating Item */}
        <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <img 
            src="/images/pure_veggies_bowl_transparent.png" 
            alt="Healthy Veggie Bowl" 
            className="hero-floating-item"
            style={{ 
              width: '45vw', 
              maxWidth: '600px', 
              minWidth: '300px',
              objectFit: 'contain',
              transform: 'rotate(-5deg)',
              filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.2))'
            }} 
          />
        </div>

        {/* Structured Text Side Panels */}
        <div style={{ position: 'absolute', bottom: '40px', left: '40px', zIndex: 3, textAlign: 'left', maxWidth: '250px' }}>
          <div className="hero-text-stagger" style={{ fontSize: '1.2rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: '0.5rem', color: 'var(--color-text)' }}>
            Fresh Veggie Bowl
          </div>
          <div className="hero-text-stagger" style={{ fontSize: '0.85rem', color: 'var(--color-gray)', lineHeight: '1.4' }}>
            Seeking for unforgettable taste sensations? Our exclusive veggie bowl is right for you.
          </div>
        </div>

        <div style={{ position: 'absolute', top: '40%', right: '40px', zIndex: 3, textAlign: 'right' }}>
          <div className="hero-text-stagger" style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-text)', lineHeight: '1' }}>
            ₹150
          </div>
          <div className="hero-text-stagger" style={{ fontSize: '0.8rem', color: 'var(--color-gray)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>
            PERFECTLY SPICED
          </div>
          <button className="btn-primary hero-text-stagger" style={{ borderRadius: '50px', padding: '1rem 2rem', fontWeight: 700, letterSpacing: '1px' }}>
            ORDER NOW
          </button>
        </div>
      </section>

      {/* Metadata Scroll Section */}
      <section ref={metadataRef} style={{ padding: '8rem 2rem', backgroundColor: 'var(--color-bg)', borderTop: '2px solid rgba(226,24,24,0.3)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '2rem', marginBottom: '4rem', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', color: '#888' }}>
            <span>PRODUCTION: GYC KITCHENS</span>
            <span>HYGIENIC . LOCAL . FAST</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', marginBottom: '6rem' }}>
            <div className="circle-stat" style={{ width: '160px', height: '160px', borderRadius: '50%', border: '4px solid #E21818', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)' }}>
              <span style={{ fontSize: '0.9rem', color: '#888', letterSpacing: '1px' }}>AVG PREP</span>
              <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff' }}>30m</span>
            </div>
            
            <div className="circle-stat" style={{ width: '160px', height: '160px', borderRadius: '50%', backgroundColor: '#E21818', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <span style={{ fontSize: '0.9rem', letterSpacing: '1px' }}>DELIVERY</span>
              <span style={{ fontSize: '2.5rem', fontWeight: 900 }}>ZERO</span>
            </div>
          </div>
          
          <h3 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', textAlign: 'center', fontWeight: 900, maxWidth: '1000px', margin: '0 auto', lineHeight: '1.1' }}>
            AUTHENTIC HOME-COOKED MEALS BY LOCAL GYC RESIDENTS.
          </h3>
        </div>
      </section>

      {/* Transition Block */}
      <section ref={transitionRef} style={{ backgroundColor: '#FFFFFF', padding: '6rem 2rem', position: 'relative', zIndex: 10 }}>
        <div className="container transition-text" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', color: '#000000', margin: 0, fontWeight: 900, letterSpacing: '-2px', textTransform: 'uppercase' }}>
            CURATED <span style={{ fontSize: 'clamp(1rem, 3vw, 2.5rem)', display: 'inline-block', verticalAlign: 'middle', margin: '0 1rem', fontWeight: 400 }}>BY</span> LOCAL CHEFS
          </h2>
        </div>
      </section>

      {/* Cinematic Booking/Gallery Section */}
      <section ref={galleryRef} style={{ padding: '8rem 2rem', backgroundColor: 'var(--color-bg)', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
            
            {/* Left Column */}
            <div className="gallery-col" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', color: '#888', letterSpacing: '2px' }}>01 - THE CONCEPT</h4>
              <p style={{ fontSize: '1.2rem', color: '#ccc', lineHeight: '1.6', fontFamily: 'var(--font-body)' }}>
                GYC Eats follows the journey of local residents crafting hyper-authentic meals. Connect directly with the makers of your food, skipping the massive logistics chains for a raw, uncompromising culinary experience.
              </p>
              <div style={{ height: '200px', backgroundColor: '#1a1a1a', border: '1px solid #333' }}></div>
            </div>

            {/* Center Booking Card */}
            <div className="gallery-col" style={{ backgroundColor: '#050505', border: '2px solid #E21818', padding: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', transform: 'translateY(-2rem)' }}>
              <span style={{ fontSize: '0.9rem', color: '#E21818', letterSpacing: '3px', marginBottom: '1rem' }}>FEATURED MEAL</span>
              <h3 style={{ fontSize: '3rem', color: '#fff', marginBottom: '2rem', lineHeight: '1' }}>SPICY PANEER<br/>TIKKA</h3>
              
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '3rem' }}>
                <div>
                  <div style={{ color: '#888', fontSize: '0.8rem', letterSpacing: '1px' }}>PRICE</div>
                  <div style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>₹250</div>
                </div>
                <div>
                  <div style={{ color: '#888', fontSize: '0.8rem', letterSpacing: '1px' }}>PREP TIME</div>
                  <div style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>35 MIN</div>
                </div>
              </div>
              
              <button onClick={handleOrderNow} disabled={loadingOrder} className="btn-primary" style={{ width: '100%', padding: '1.2rem', fontSize: '1.2rem', backgroundColor: '#E21818', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                {loadingOrder ? <Loader2 className="animate-spin" /> : 'ORDER NOW'}
              </button>
            </div>

            {/* Right Column */}
            <div className="gallery-col" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', color: '#888', letterSpacing: '2px' }}>02 - FRESHNESS</h4>
              <p style={{ fontSize: '1.2rem', color: '#ccc', lineHeight: '1.6', fontFamily: 'var(--font-body)' }}>
                Initially designed for standard delivery, the platform evolved into a localized, community-driven network. Food is cooked to order, hot, and brutally fresh.
              </p>
              <div style={{ height: '200px', backgroundColor: '#1a1a1a', border: '1px solid #333' }}></div>
            </div>

          </div>
        </div>
      </section>

      {/* Footer / Outro */}
      <section style={{ padding: '4rem 2rem 10rem', backgroundColor: '#0A0A0A', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <h2 style={{ fontSize: 'clamp(4rem, 15vw, 12rem)', color: '#111', margin: 0, lineHeight: '0.8', letterSpacing: '-5px' }}>
          GYC EATS
        </h2>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-3rem' }}>
          <div style={{ backgroundColor: '#E21818', padding: '1.5rem', borderRadius: '50%' }}>
            <Heart size={40} color="white" fill="white" />
          </div>
        </div>
      </section>

      <style>
        {`
          @keyframes pulseDot {
            0% { box-shadow: 0 0 0 0 rgba(226, 24, 24, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(226, 24, 24, 0); }
            100% { box-shadow: 0 0 0 0 rgba(226, 24, 24, 0); }
          }
          @keyframes notificationFloat {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
          }
          .floating-deal {
            animation: notificationFloat 3s ease-in-out infinite;
          }
          @keyframes float {
            0% { transform: translateY(0px) rotate(-5deg); }
            50% { transform: translateY(-15px) rotate(-2deg); }
            100% { transform: translateY(0px) rotate(-5deg); }
          }
          .hero-floating-item {
            animation: float 4s ease-in-out infinite;
          }
          @keyframes drawStroke {
            to { stroke-dashoffset: 0; }
          }
          .doodle-shape {
            stroke-dasharray: 1000;
            stroke-dashoffset: 1000;
            animation: drawStroke 2s ease-out forwards 1.5s;
          }
        `}
      </style>

      {/* Fixed Deals Notification */}
      <div className="floating-deal" style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, backgroundColor: 'rgba(20, 20, 20, 0.95)', border: '1px solid #E21818', borderRadius: '50px', padding: '0.8rem 1.8rem', display: 'flex', alignItems: 'center', gap: '15px', backdropFilter: 'blur(10px)', boxShadow: '0 8px 32px rgba(226, 24, 24, 0.2)' }}>
        <div style={{ width: '8px', height: '8px', backgroundColor: '#E21818', borderRadius: '50%', animation: 'pulseDot 2s infinite' }} />
        <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>🔥 FLASH DEAL: FLAT 20% OFF ON DESI STREET FOOD!</span>
      </div>

    </div>
  );
}
