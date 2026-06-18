import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, RefreshCw } from 'lucide-react';

function TemplatePanel({ onSelectTemplate, apiUrl }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/templates`);
      if (res.ok) {
        const data = await res.json();
        setTemplates(data);
      } else {
        throw new Error('Failed to load presets');
      }
    } catch (err) {
      console.error(err);
      setError('Could not load preset scenarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [apiUrl]);

  if (loading) {
    return (
      <div style={{ padding: '12px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        Loading preset scenarios...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '12px 0', fontSize: '0.85rem', color: 'var(--danger)' }}>
        {error} <button onClick={fetchTemplates} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
      </div>
    );
  }

  return (
    <div className="template-panel-container" style={{ marginBottom: '24px' }}>
      <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <FileSpreadsheet size={16} style={{ color: 'var(--primary)' }} />
        <span>Load Demo Scenario Preset</span>
      </h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {templates.map(template => (
          <button
            key={template.id}
            type="button"
            className="btn btn-secondary"
            onClick={() => onSelectTemplate(template.content)}
            style={{ fontSize: '0.8rem', padding: '8px 14px', borderRadius: '6px', backgroundColor: 'rgba(6, 182, 212, 0.05)', borderColor: 'rgba(6, 182, 212, 0.15)' }}
          >
            {template.title}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TemplatePanel;
