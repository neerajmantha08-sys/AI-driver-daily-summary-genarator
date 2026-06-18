import React from 'react';
import { BarChart3, Star, Clock, AlertOctagon, TrendingUp, HelpCircle } from 'lucide-react';

function AnalyticsDashboard({ analytics }) {
  if (!analytics) return null;

  const {
    totalReports = 0,
    averageRating = 0,
    dailyUsage = [],
    qualityTrend = [],
    mostCommonIssues = [],
    adminMeta = null
  } = analytics;

  // SVG Line Chart renderer for Daily Usage
  const renderUsageChart = () => {
    if (!dailyUsage || dailyUsage.length === 0) {
      return <div className="empty-chart">No daily usage data yet.</div>;
    }

    const maxCount = Math.max(...dailyUsage.map(d => d.count), 5);
    const width = 500;
    const height = 180;
    const padding = 25;

    // Map points to coordinates
    const points = dailyUsage.map((d, index) => {
      const x = padding + (index * (width - padding * 2)) / Math.max(dailyUsage.length - 1, 1);
      const y = height - padding - (d.count * (height - padding * 2)) / maxCount;
      return { x, y, date: d.date, count: d.count };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    
    // Gradient fill path
    const areaPath = points.length > 0 
      ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : '';

    return (
      <div style={{ flexGrow: 1 }}>
        <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
          <span>Daily Generations Tracker</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>Last {dailyUsage.length} Days</span>
        </h4>
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          {[0, 0.5, 1].map((ratio, i) => {
            const y = padding + ratio * (height - padding * 2);
            const val = Math.round(maxCount - ratio * maxCount);
            return (
              <g key={i}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                <text x={padding - 5} y={y + 4} fill="var(--text-dark)" fontSize="9" textAnchor="end">{val}</text>
              </g>
            );
          })}

          {/* Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#usageGrad)" />}

          {/* Line Path */}
          <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2.5" />

          {/* Data Nodes */}
          {points.map((p, i) => (
            <g key={i} className="chart-node">
              <circle cx={p.x} cy={p.y} r="4" fill="var(--bg-main)" stroke="var(--primary)" strokeWidth="2" />
              <title>{`${p.date}: ${p.count} debriefs`}</title>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // SVG Line Chart renderer for Quality Trend (Feedback Rating)
  const renderQualityChart = () => {
    if (!qualityTrend || qualityTrend.length === 0) {
      return <div className="empty-chart">No quality ratings logged.</div>;
    }

    const width = 500;
    const height = 180;
    const padding = 25;

    // Map ratings (1 to 5) to coordinates
    const points = qualityTrend.map((q, index) => {
      const x = padding + (index * (width - padding * 2)) / Math.max(qualityTrend.length - 1, 1);
      const y = height - padding - ((q.avgRating - 1) * (height - padding * 2)) / 4; // Map 1-5 scale to height
      return { x, y, date: q.date, avgRating: q.avgRating };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    const areaPath = points.length > 0 
      ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : '';

    return (
      <div style={{ flexGrow: 1 }}>
        <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
          <span>AI Quality Trend Index</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>Satisfaction Scale</span>
        </h4>
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines for rating stars */}
          {[1, 3, 5].map((star, i) => {
            const y = height - padding - ((star - 1) * (height - padding * 2)) / 4;
            return (
              <g key={i}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                <text x={padding - 5} y={y + 4} fill="var(--text-dark)" fontSize="9" textAnchor="end">{star}★</text>
              </g>
            );
          })}

          {/* Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#qualityGrad)" />}

          {/* Line Path */}
          <path d={linePath} fill="none" stroke="var(--secondary)" strokeWidth="2.5" />

          {/* Data Nodes */}
          {points.map((p, i) => (
            <g key={i} className="chart-node">
              <circle cx={p.x} cy={p.y} r="4" fill="var(--bg-main)" stroke="var(--secondary)" strokeWidth="2" />
              <title>{`${p.date}: ${p.avgRating} Average Rating`}</title>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // Horizontal Bottlenecks chart
  const renderBottlenecks = () => {
    const maxVal = Math.max(...mostCommonIssues.map(i => i.count), 1);
    
    return (
      <div style={{ flexGrow: 1 }}>
        <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Key Supply Chain & Logistics Bottlenecks
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mostCommonIssues.map((item, idx) => {
            const percentage = Math.round((item.count / maxVal) * 100);
            return (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>{item.issue}</span>
                  <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{item.count} Reports ({percentage}%)</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '9999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <div 
                    style={{ 
                      width: `${percentage}%`, 
                      height: '100%', 
                      background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', 
                      borderRadius: '9999px',
                      transition: 'width 1s ease-out'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Metrics Cards row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="glass-card stat-mini-card">
          <div className="stat-icon-wrapper">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-num">{totalReports}</span>
            <span className="stat-lbl">Aggregate Run Reports</span>
          </div>
        </div>

        <div className="glass-card stat-mini-card">
          <div className="stat-icon-wrapper orange">
            <Star size={24} fill="var(--secondary)" />
          </div>
          <div className="stat-info">
            <span className="stat-num">{averageRating} / 5</span>
            <span className="stat-lbl">Overall Feedback Score</span>
          </div>
        </div>

        <div className="glass-card stat-mini-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-num">Gemini-1.5-Flash</span>
            <span className="stat-lbl">Primary Core Engine</span>
          </div>
        </div>

        <div className="glass-card stat-mini-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
            <AlertOctagon size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-num">
              {mostCommonIssues[0] ? mostCommonIssues[0].issue.split(' ')[0] : 'None'}
            </span>
            <span className="stat-lbl">Top Bottleneck Category</span>
          </div>
        </div>
      </div>

      {/* SVG Trend Graphs grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '32px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          {renderUsageChart()}
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          {renderQualityChart()}
        </div>
      </div>

      {/* Horizontal Bottlenecks chart */}
      <div className="glass-card">
        {renderBottlenecks()}
      </div>

      {/* Admin metadata details */}
      {adminMeta && (
        <div className="glass-card" style={{ marginTop: '32px', borderLeft: '4px solid var(--primary)', backgroundColor: 'rgba(6, 182, 212, 0.03)' }}>
          <h4 style={{ fontSize: '0.95rem', color: 'var(--primary)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={16} />
            <span>Admin Diagnostic Portal</span>
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <div><strong>Active DBMS:</strong> {adminMeta.activeDatabase}</div>
            <div><strong>System Time:</strong> {new Date(adminMeta.systemTime).toLocaleString()}</div>
            <div><strong>Node Core:</strong> {adminMeta.nodeVersion}</div>
            <div><strong>OS Kernel:</strong> {adminMeta.platform}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalyticsDashboard;
