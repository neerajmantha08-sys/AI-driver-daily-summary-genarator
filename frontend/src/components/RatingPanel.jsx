import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown, CheckCircle } from 'lucide-react';

function RatingPanel({ generationId, apiUrl }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!generationId) return;

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          generationId,
          rating,
          comment
        })
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const errData = await response.json();
        alert(`Feedback failed: ${errData.message || errData.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Feedback submission failed due to network error.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="feedback-box" style={{ marginTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
          <CheckCircle size={20} />
          <span style={{ fontWeight: '600' }}>Thank you! Your feedback has been registered.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-box" style={{ marginTop: '16px' }}>
      <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '8px' }}>
        Rate Report Quality
      </h4>
      
      {/* Thumbs Up/Down and Star Rating Container */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', margin: '12px 0' }}>
        {/* Thumbs selection */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className={`icon-btn ${rating >= 4 ? 'active' : ''}`}
            onClick={() => setRating(5)}
            title="Thumbs Up"
            style={{ 
              backgroundColor: rating >= 4 ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
              color: rating >= 4 ? 'var(--success)' : 'var(--text-muted)',
              padding: '8px',
              border: '1px solid ' + (rating >= 4 ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)')
            }}
          >
            <ThumbsUp size={18} />
          </button>
          <button
            type="button"
            className={`icon-btn ${rating <= 2 ? 'active' : ''}`}
            onClick={() => setRating(1)}
            title="Thumbs Down"
            style={{ 
              backgroundColor: rating <= 2 ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
              color: rating <= 2 ? 'var(--danger)' : 'var(--text-muted)',
              padding: '8px',
              border: '1px solid ' + (rating <= 2 ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-color)')
            }}
          >
            <ThumbsDown size={18} />
          </button>
        </div>

        {/* Vertical divider */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>

        {/* Stars selection */}
        <div className="rating-stars" style={{ margin: 0 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button 
              key={star} 
              type="button" 
              className={`star-btn ${star <= rating ? 'active' : ''}`}
              onClick={() => setRating(star)}
              title={`${star} Stars`}
            >
              <Star className="star-icon" style={{ width: '22px', height: '22px' }} />
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          className="feedback-comment-input"
          placeholder="Add an optional comment (e.g. Missing delay durations, Excellent risk assessment...)" 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          style={{ width: '100%', marginBottom: '12px' }}
        />
        <button 
          type="submit" 
          className="btn btn-secondary" 
          disabled={loading || !generationId}
          style={{ fontSize: '0.85rem', padding: '8px 16px' }}
        >
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}

export default RatingPanel;
