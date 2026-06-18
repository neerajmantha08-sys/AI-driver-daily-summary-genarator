import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, History, BarChart3, TrendingUp, AlertTriangle, Truck, Star } from 'lucide-react';
import { API_URL } from '../App';

function Home() {
  const [stats, setStats] = useState({
    totalReports: 0,
    averageRating: 0,
    activeIssues: 0,
    activeRoutes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_URL}/analytics`);
        if (res.ok) {
          const data = await res.json();
          // Extract metrics
          const uniqueRoutes = new Set();
          const historyRes = await fetch(`${API_URL}/history`);
          let totalIssues = 0;
          if (historyRes.ok) {
            const historyData = await historyRes.json();
            historyData.forEach(h => {
              uniqueRoutes.add(h.route);
              if (h.inputData?.tripIssues && h.inputData.tripIssues.trim() !== '' && h.inputData.tripIssues.toLowerCase() !== 'none') {
                totalIssues++;
              }
            });
          }
          
          setStats({
            totalReports: data.totalReports,
            averageRating: data.averageRating || 0,
            activeIssues: totalIssues,
            activeRoutes: uniqueRoutes.size,
          });
        }
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="home-container">
      {/* Top Welcome Title */}
      <div className="page-header">
        <h2>Operations Hub</h2>
        <p>HK Shipping Private Limited — Logistics & Fleet Debrief Control Center</p>
      </div>

      {/* Grid Layout: Welcome and Quick Stats */}
      <div className="welcome-grid">
        <div className="glass-card branding-card">
          <div className="branding-content">
            <span className="brand-badge">HK Shipping AI Toolset</span>
            <h3 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>AI-Powered Driver Debriefs</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', maxWidth: '600px' }}>
              Transform raw driver trip notes, traffic delays, and logistical bottlenecks into clean, structured management reports. Track operational risk, calculate quality trends, and identify common bottleneck issues.
            </p>
            <div className="btn-action-group">
              <Link to="/generator" className="btn btn-primary">
                <FileText size={18} />
                <span>New Debrief Report</span>
              </Link>
              <Link to="/history" className="btn btn-secondary">
                <History size={18} />
                <span>Review Archives</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="quick-stats-grid">
          <div className="glass-card stat-mini-card">
            <div className="stat-icon-wrapper">
              <Truck size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-num">{loading ? '...' : stats.totalReports}</span>
              <span className="stat-lbl">Debriefs Logged</span>
            </div>
          </div>

          <div className="glass-card stat-mini-card">
            <div className="stat-icon-wrapper orange">
              <Star size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-num">{loading ? '...' : `${stats.averageRating} / 5`}</span>
              <span className="stat-lbl">Debrief Quality Avg</span>
            </div>
          </div>

          <div className="glass-card stat-mini-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
              <AlertTriangle size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-num">{loading ? '...' : stats.activeIssues}</span>
              <span className="stat-lbl">Incidents Reported</span>
            </div>
          </div>

          <div className="glass-card stat-mini-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-num">{loading ? '...' : stats.activeRoutes}</span>
              <span className="stat-lbl">Monitored Routes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Explanations Section */}
      <div className="features-panel">
        <h3 className="section-title">Debrief Management Services</h3>
        <div className="features-grid">
          <div className="feature-item-card">
            <FileText className="feature-icon-box" />
            <h3>AI Summary Generator</h3>
            <p>Enter vehicle numbers, routes, delay breakdowns, and issues faced. Get a structured 9-section report immediately detailing delay breakdowns, risk assessments, and action recommendations.</p>
          </div>

          <div className="feature-item-card">
            <History className="feature-icon-box" style={{ color: 'var(--secondary)' }} />
            <h3>Archival Records</h3>
            <p>Review historical generation logs, copy summaries instantly, download clean TXT files or formatted PDF documents, and regenerate summaries with updated inputs.</p>
          </div>

          <div className="feature-item-card">
            <BarChart3 className="feature-icon-box" style={{ color: 'var(--success)' }} />
            <h3>Operations Analytics</h3>
            <p>Visualize fleet metrics, trace daily report submissions, monitor overall feedback scores, and track the most common logistics bottlenecks (traffic, weather, customs, or mechanical).</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
