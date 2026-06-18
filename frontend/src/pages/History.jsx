import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import HistoryList from '../components/HistoryList';
import { API_URL } from '../App';

function History() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/history`);
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      } else {
        throw new Error('Failed to load history data');
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve transit archives from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="history-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Trip Archives</h2>
          <p>Browse, filter, copy, and download past daily debrief summaries logged in the system.</p>
        </div>
        <button 
          className="btn btn-secondary" 
          onClick={fetchHistory} 
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} style={{ animation: loading ? 'spin 1.5s infinite linear' : 'none' }} />
          <span>Refresh List</span>
        </button>
      </div>

      {loading ? (
        <div className="empty-state" style={{ padding: '60px 0' }}>
          <RefreshCw className="empty-state-icon" style={{ animation: 'spin 1.5s infinite linear', width: '40px', height: '40px' }} />
          <p>Syncing archives with server database...</p>
        </div>
      ) : error ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '16px' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchHistory}>Retry Now</button>
        </div>
      ) : (
        <HistoryList 
          reports={reports} 
          onReload={fetchHistory} 
          apiUrl={API_URL} 
        />
      )}
    </div>
  );
}

export default History;
