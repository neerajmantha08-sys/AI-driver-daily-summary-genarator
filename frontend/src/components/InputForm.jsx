import React from 'react';
import { FileText, RefreshCw } from 'lucide-react';

function InputForm({ formData, errors, onChange, onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="glass-card">
      <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--primary)' }}>Trip Parameters</h3>
      
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="driverName">Driver Name *</label>
          <input 
            type="text" 
            id="driverName"
            name="driverName" 
            placeholder="e.g. Rajesh Kumar" 
            value={formData.driverName}
            onChange={onChange} 
          />
          {errors.driverName && <span className="validation-error">{errors.driverName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="supervisorName">Supervisor Name *</label>
          <input 
            type="text" 
            id="supervisorName"
            name="supervisorName" 
            placeholder="e.g. Amit Sharma" 
            value={formData.supervisorName}
            onChange={onChange} 
          />
          {errors.supervisorName && <span className="validation-error">{errors.supervisorName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="tripDate">Trip Date *</label>
          <input 
            type="date" 
            id="tripDate"
            name="tripDate" 
            value={formData.tripDate}
            onChange={onChange} 
          />
          {errors.tripDate && <span className="validation-error">{errors.tripDate}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="vehicleNumber">Vehicle Number *</label>
          <input 
            type="text" 
            id="vehicleNumber"
            name="vehicleNumber" 
            placeholder="e.g. MH-12-PQ-9876" 
            value={formData.vehicleNumber}
            onChange={onChange} 
          />
          {errors.vehicleNumber && <span className="validation-error">{errors.vehicleNumber}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="route">Route *</label>
          <input 
            type="text" 
            id="route"
            name="route" 
            placeholder="e.g. Mumbai Port to Pune Warehouse" 
            value={formData.route}
            onChange={onChange} 
          />
          {errors.route && <span className="validation-error">{errors.route}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="deliveryStatus">Delivery Status *</label>
          <select 
            id="deliveryStatus"
            name="deliveryStatus" 
            value={formData.deliveryStatus}
            onChange={onChange}
          >
            <option value="Completed">Completed</option>
            <option value="Partially Completed">Partially Completed</option>
            <option value="Pending">Pending / Delayed</option>
            <option value="Rescheduled">Rescheduled</option>
          </select>
        </div>

        <div className="form-group full-width">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label htmlFor="tripIssues">Trip Issues Faced (Logistical/Mechanical)</label>
            <span className="char-counter">{formData.tripIssues.length} / 1000</span>
          </div>
          <textarea 
            id="tripIssues"
            name="tripIssues" 
            rows="3" 
            placeholder="Specify mechanical failures, flat tires, documentation delays, customs checks or other challenges..."
            value={formData.tripIssues}
            onChange={onChange}
          ></textarea>
          {errors.tripIssues && <span className="validation-error">{errors.tripIssues}</span>}
        </div>

        <div className="form-group full-width">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label htmlFor="delays">Delays (Locations & Duration)</label>
            <span className="char-counter">{formData.delays.length} / 1000</span>
          </div>
          <textarea 
            id="delays"
            name="delays" 
            rows="3" 
            placeholder="e.g., Lonavala Toll Plaza (traffic jam - 45 mins), Khalapur Food Mall (mandatory driver rest - 30 mins)..."
            value={formData.delays}
            onChange={onChange}
          ></textarea>
          {errors.delays && <span className="validation-error">{errors.delays}</span>}
        </div>

        <div className="form-group full-width">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label htmlFor="deliveryNotes">Delivery / Operational Notes</label>
            <span className="char-counter">{formData.deliveryNotes.length} / 2000</span>
          </div>
          <textarea 
            id="deliveryNotes"
            name="deliveryNotes" 
            rows="3" 
            placeholder="Details about client receiver coordination, cargo condition on arrival, security seals, weather parameters..."
            value={formData.deliveryNotes}
            onChange={onChange}
          ></textarea>
          {errors.deliveryNotes && <span className="validation-error">{errors.deliveryNotes}</span>}
        </div>

        <div className="form-group full-width">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label htmlFor="additionalComments">Additional Comments</label>
            <span className="char-counter">{formData.additionalComments ? formData.additionalComments.length : 0} / 1000</span>
          </div>
          <textarea 
            id="additionalComments"
            name="additionalComments" 
            rows="2" 
            placeholder="Any other supervisor feedback or recommendations..."
            value={formData.additionalComments || ''}
            onChange={onChange}
          ></textarea>
          {errors.additionalComments && <span className="validation-error">{errors.additionalComments}</span>}
        </div>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary" 
        disabled={loading}
        style={{ width: '100%' }}
      >
        {loading ? (
          <>
            <RefreshCw className="icon-btn-icon" style={{ animation: 'spin 1.5s infinite linear' }} />
            <span>Running Debrief Intelligence...</span>
          </>
        ) : (
          <>
            <FileText size={18} />
            <span>Generate Summary Report</span>
          </>
        )}
      </button>
    </form>
  );
}

export default InputForm;
