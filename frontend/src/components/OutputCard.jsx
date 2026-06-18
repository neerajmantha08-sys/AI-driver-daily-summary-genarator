import React from 'react';
import { Copy, Download, FileText, RefreshCw, Share2 } from 'lucide-react';
import { jsPDF } from 'jspdf';

function OutputCard({ result, onRegenerate }) {
  if (!result) return null;

  // Copy report to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(result.aiResponse || result.ai_output);
    alert('Report markdown copied to clipboard!');
  };

  // Share link
  const handleShare = () => {
    const shareUrl = `${window.location.origin}/#/history/${result.id}`;
    navigator.clipboard.writeText(shareUrl);
    alert(`Shareable report link copied to clipboard:\n${shareUrl}`);
  };

  // Download raw TXT file
  const handleDownloadTxt = () => {
    const aiText = result.aiResponse || result.ai_output;
    const fileContent = `HK SHIPPING PRIVATE LIMITED - DAILY DEBRIEF REPORT\n` + 
      `==================================================\n` +
      `Driver: ${result.driverName || result.driver}\n` +
      `Supervisor: ${result.supervisorName || result.supervisor}\n` +
      `Date: ${result.tripDate || (result.inputData?.tripDate || '')}\n` +
      `Vehicle: ${result.vehicleNumber || (result.inputData?.vehicleNumber || '')}\n` +
      `Route: ${result.route || (result.inputData?.route || '')}\n` +
      `Delivery Status: ${result.inputData?.deliveryStatus || ''}\n` +
      `Generated: ${new Date(result.createdAt || result.created_at).toLocaleString()}\n` +
      `==================================================\n\n` +
      aiText;

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `HK_Shipping_Debrief_${result.driverName || result.driver}_${result.tripDate || 'report'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Download PDF file
  const handleDownloadPdf = () => {
    const aiText = result.aiResponse || result.ai_output;
    const driver = result.driverName || result.driver;
    const supervisor = result.supervisorName || result.supervisor;
    const tripDate = result.tripDate || (result.inputData?.tripDate || '');
    const vehicle = result.vehicleNumber || (result.inputData?.vehicleNumber || '');
    const route = result.route || (result.inputData?.route || '');
    const deliveryStatus = result.inputData?.deliveryStatus || 'Completed';

    const doc = new jsPDF();
    
    // Title Banner
    doc.setFillColor(15, 23, 42); // Dark sidebar color
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(6, 182, 212); // Cyan accent
    doc.text("HK SHIPPING PRIVATE LIMITED", 14, 18);

    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184); // Muted grey
    doc.setFont("helvetica", "normal");
    doc.text("Operations Control Center - Daily Driver Debrief Report", 14, 27);
    doc.setTextColor(249, 115, 22); // Orange accent
    doc.text(`Report ID: ${result.id}`, 14, 34);

    // Trip parameters block
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text("TRANSIT LOG METADATA", 14, 52);
    doc.line(14, 55, 196, 55);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text(`Driver Name: ${driver}`, 14, 63);
    doc.text(`Supervisor: ${supervisor}`, 14, 70);
    doc.text(`Date Logged: ${tripDate}`, 14, 77);
    doc.text(`Vehicle No: ${vehicle}`, 110, 63);
    doc.text(`Route Details: ${route}`, 110, 70);
    doc.text(`Final Status: ${deliveryStatus}`, 110, 77);
    doc.line(14, 82, 196, 82);

    // Print AI Generated Content, wrapping text and paginating
    const splitText = doc.splitTextToSize(aiText, 182); // 182mm content width
    let y = 92;
    
    splitText.forEach(line => {
      if (y > 280) { // page end
        doc.addPage();
        y = 20; // reset on new page
      }
      
      if (line.startsWith("###") || line.startsWith("####") || /^\d+\./.test(line)) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(6, 182, 212); // cyan headers
        const cleaned = line.replace(/^[#\s]+/, "");
        doc.text(cleaned, 14, y);
        y += 8;
      } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(45, 55, 72); // Charcoal text
        const cleaned = line.replace(/\*\*/g, ""); // strip bold indicators
        doc.text(cleaned, 14, y);
        y += 6;
      }
    });

    doc.save(`HK_Shipping_Debrief_${driver}_${tripDate}.pdf`);
  };

  // Convert markdown to display elements locally (simple bold and title renderer)
  const renderFormattedMarkdown = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('###') || line.startsWith('####')) {
        return <h3 key={idx} style={{ color: 'var(--primary)', marginTop: '16px', marginBottom: '8px' }}>{line.replace(/^[#\s]+/, '')}</h3>;
      }
      if (line.trim().startsWith('-')) {
        return <ul key={idx} style={{ marginLeft: '20px', marginBottom: '8px' }}><li style={{ marginBottom: '4px' }}>{line.replace(/^-\s*/, '')}</li></ul>;
      }
      
      // Handle bold blocks **text**
      const parts = line.split(/\*\*([^*]+)\*\*/g);
      if (parts.length > 1) {
        return (
          <p key={idx} style={{ marginBottom: '8px' }}>
            {parts.map((part, i) => i % 2 === 1 ? <strong key={i} style={{ color: 'var(--secondary)' }}>{part}</strong> : part)}
          </p>
        );
      }

      return line.trim() ? <p key={idx} style={{ marginBottom: '8px' }}>{line}</p> : <div key={idx} style={{ height: '8px' }}></div>;
    });
  };

  const aiTextContent = result.aiResponse || result.ai_output;

  return (
    <div className="report-result-panel" style={{ flexGrow: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>Generated Debrief Summary</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="icon-btn" title="Copy to clipboard" onClick={handleCopy}>
            <Copy size={18} />
          </button>
          <button className="icon-btn" title="Share Report link" onClick={handleShare}>
            <Share2 size={18} />
          </button>
          <button className="icon-btn" title="Download TXT" onClick={handleDownloadTxt}>
            <Download size={18} />
          </button>
          <button className="icon-btn" title="Download PDF" onClick={handleDownloadPdf}>
            <FileText size={18} />
          </button>
          {onRegenerate && (
            <button className="icon-btn" title="Regenerate Report" onClick={onRegenerate}>
              <RefreshCw size={18} />
            </button>
          )}
        </div>
      </div>

      {/* The Rendered Markdown Box */}
      <div className="report-output-box">
        {renderFormattedMarkdown(aiTextContent)}
      </div>
    </div>
  );
}

export default OutputCard;
