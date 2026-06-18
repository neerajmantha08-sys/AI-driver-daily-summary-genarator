import React from 'react';
import { Truck } from 'lucide-react';

function LoadingSpinner({ message = "HK Shipping Intelligence Engine Parsing Route Parameters..." }) {
  return (
    <div className="loading-overlay" style={{ flexGrow: 1 }}>
      <div className="truck-track">
        <Truck className="truck-runner" />
      </div>
      <p className="loading-text">{message}</p>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
        Please wait, invoking Gemini AI and analyzing operational risks...
      </p>
    </div>
  );
}

export default LoadingSpinner;
