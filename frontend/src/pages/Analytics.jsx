import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import { API_URL } from '../App';

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/admin/analytics`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      } else {
        throw new Error('Failed to retrieve analytics payload');
      }
    } catch (err) {
      console.error(err);
      setError('Could not establish contact with analytics server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="analytics-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Operational Analytics</h2>
          <p>Real-time telemetry regarding report generations, rating metrics, and logistical bottlenecks.</p>
        </div>
        <button 
          className="btn btn-secondary" 
          onClick={fetchAnalytics} 
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} style={{ animation: loading ? 'spin 1.5s infinite linear' : 'none' }} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {loading ? (
        <div className="empty-state" style={{ padding: '60px 0' }}>
          <RefreshCw className="empty-state-icon" style={{ animation: 'spin 1.5s infinite linear', width: '40px', height: '40px' }} />
          <p>Compiling database analytics metrics...</p>
        </div>
      ) : error ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', borderColor: 'var(--danger)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <ShieldAlert size={48} style={{ color: 'var(--danger)', marginBottom: '16px' }} />
          <p style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '16px' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchAnalytics}>Retry Connection</button>
        </div>
      ) : (
        <AnalyticsDashboard analytics={analytics} />
      )}
    </div>
  );
}

export default Analytics;
