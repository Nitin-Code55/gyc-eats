import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('customer'); // Mock choice for dev
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (phone.length >= 10) setStep(2);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const success = await login(phone, otp, 'Test User', role);
    if (success) {
      if (role === 'vendor') navigate('/dashboard');
      else if (role === 'admin') navigate('/admin');
      else navigate('/vendors');
    } else {
      alert('Invalid OTP. Use 1234');
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 className="text-center mb-6">Login to GYC Eats</h2>
        
        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="flex-col gap-4">
            <div>
              <label className="text-sm font-medium">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="10-digit number" className="mt-2" />
            </div>
            
            <div className="mt-4">
              <label className="text-sm font-medium">Sign in as (Dev Mock)</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-2">
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            
            <button type="submit" className="btn-primary mt-6 w-full">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="flex-col gap-4">
            <div>
              <label className="text-sm font-medium">Enter OTP (Mock: 1234)</label>
              <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required className="mt-2" />
            </div>
            <button type="submit" className="btn-primary mt-6 w-full">Verify & Login</button>
          </form>
        )}
      </div>
    </div>
  );
}
