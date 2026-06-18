import React, { useState } from 'react';
import { Search, Eye, Copy, Download, FileText, X } from 'lucide-react';
import OutputCard from './OutputCard';
import RatingPanel from './RatingPanel';

function HistoryList({ reports, onReload, apiUrl }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedReport, setSelectedReport] = useState(null);

  // Filter logic
  const filteredReports = reports.filter(r => {
    const driverMatch = r.driverName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        r.route?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        r.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const status = r.inputData?.deliveryStatus || 'Completed';
    const statusMatch = statusFilter === 'ALL' || status.toUpperCase() === statusFilter.toUpperCase();

    return driverMatch && statusMatch;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Completed': return 'badge-success';
      case 'Partially Completed': return 'badge-warning';
      case 'Pending':
      case 'Pending / Delayed': return 'badge-danger';
      case 'Rescheduled': return 'badge-warning';
      default: return 'badge-success';
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    alert('Report copied to clipboard!');
  };

  return (
    <div>
      {/* Search and Filters */}
      <div className="search-bar-row">
        <div className="search-input-wrapper">
          <Search className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by driver, route, or vehicle number..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select 
          className="filter-select" 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Partially Completed">Partially Completed</option>
          <option value="Pending">Pending / Delayed</option>
          <option value="Rescheduled">Rescheduled</option>
        </select>
      </div>

      {/* Reports Table Grid */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Driver</th>
              <th>Vehicle</th>
              <th>Route</th>
              <th>Status</th>
              <th>Response Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  No historical debrief summaries match the filters.
                </td>
              </tr>
            ) : (
              filteredReports.map((report) => {
                const status = report.inputData?.deliveryStatus || 'Completed';
                return (
                  <tr key={report.id}>
                    <td>{report.tripDate}</td>
                    <td style={{ fontWeight: '500' }}>{report.driverName}</td>
                    <td>{report.vehicleNumber}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{report.route}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(status)}`}>
                        {status}
                      </span>
                    </td>
                    <td>{report.responseTime ? `${(report.responseTime / 1000).toFixed(2)}s` : 'N/A'}</td>
                    <td className="action-buttons-cell">
                      <button 
                        className="icon-btn" 
                        title="View Full Debrief Report" 
                        onClick={() => setSelectedReport(report)}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="icon-btn" 
                        title="Copy Markdown Summary" 
                        onClick={() => handleCopy(report.aiResponse)}
                      >
                        <Copy size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal overlay for viewing specific report */}
      {selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '850px',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative',
            backgroundColor: 'var(--bg-sidebar)',
            border: '1px solid var(--primary)'
          }}>
            <button 
              onClick={() => setSelectedReport(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '16px' }}>
              Transit Archive Details
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', backgroundColor: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div>
                <p><strong>Driver:</strong> {selectedReport.driverName}</p>
                <p><strong>Supervisor:</strong> {selectedReport.supervisorName}</p>
                <p><strong>Date Logged:</strong> {selectedReport.tripDate}</p>
              </div>
              <div>
                <p><strong>Vehicle:</strong> {selectedReport.vehicleNumber}</p>
                <p><strong>Route:</strong> {selectedReport.route}</p>
                <p><strong>Response Time:</strong> {selectedReport.responseTime ? `${selectedReport.responseTime} ms` : 'N/A'}</p>
              </div>
            </div>

            <OutputCard result={selectedReport} onRegenerate={null} />

            <RatingPanel generationId={selectedReport.id} apiUrl={apiUrl} />
          </div>
        </div>
      )}
    </div>
  );
}

export default HistoryList;
