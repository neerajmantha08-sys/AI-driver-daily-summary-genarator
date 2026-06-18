import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, History as HistoryIcon, BarChart3, ShieldAlert, Navigation } from 'lucide-react';
import Home from './pages/Home';
import DebriefGenerator from './pages/DebriefGenerator';
import History from './pages/History';
import Analytics from './pages/Analytics';
import './App.css';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [serverStatus, setServerStatus] = useState('CHECKING'); // CHECKING, ONLINE, OFFLINE

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch(`${API_URL.replace('/api', '')}/health`);
        if (response.ok) {
          setServerStatus('ONLINE');
        } else {
          setServerStatus('OFFLINE');
        }
      } catch (err) {
        setServerStatus('OFFLINE');
      }
    };

    checkHealth();
    // Poll server health every 15 seconds
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="app-layout">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="logo-container">
            <Navigation className="logo-icon" />
            <h1 className="company-name">HK <span>Shipping</span></h1>
          </div>
          
          <nav className="nav-links">
            <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
              <LayoutDashboard className="nav-icon" />
              <span>Dashboard Home</span>
            </NavLink>
            <NavLink to="/generator" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <FileText className="nav-icon" />
              <span>AI Debrief Generator</span>
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <HistoryIcon className="nav-icon" />
              <span>Trip History</span>
            </NavLink>
            <NavLink to="/analytics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <BarChart3 className="nav-icon" />
              <span>Analytics</span>
            </NavLink>
          </nav>

          <div className="sidebar-footer">
            <p>© 2026 HK Shipping Pvt Ltd</p>
            <p style={{ fontSize: '0.7rem', marginTop: '4px' }}>v1.0.0 (Production)</p>
          </div>
        </aside>

        {/* Main Content Pane */}
        <main className="main-content">
          <header className="top-header">
            <div className="header-title-section">
              <h1>Driver Debrief Center</h1>
            </div>
            
            <div className="header-meta">
              {serverStatus === 'ONLINE' && (
                <div className="status-indicator">
                  <span className="status-dot"></span>
                  <span>System Link: Connected</span>
                </div>
              )}
              {serverStatus === 'OFFLINE' && (
                <div className="status-indicator" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                  <span className="status-dot" style={{ backgroundColor: '#ef4444' }}></span>
                  <span>System Link: Offline</span>
                </div>
              )}
              {serverStatus === 'CHECKING' && (
                <div className="status-indicator" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                  <span className="status-dot" style={{ backgroundColor: '#f59e0b' }}></span>
                  <span>System Link: Connecting...</span>
                </div>
              )}
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
            </div>
          </header>

          <div className="container-body">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/generator" element={<DebriefGenerator />} />
              <Route path="/history" element={<History />} />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
