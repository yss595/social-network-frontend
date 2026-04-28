import React, { useState, useRef } from 'react';
import Icon from '../Icon';

const CreatePost = ({ onSubmit, theme }) => {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [rating, setRating] = useState(0);
  const fileInputRef = useRef();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;
    
    const success = await onSubmit(content, files, rating);
    if (success) {
      setContent('');
      setFiles([]);
      setRating(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  return (
    <div className="create-post-card" style={{ borderLeft: `4px solid ${theme?.primaryColor}` }}>
      <form onSubmit={handleSubmit}>
        <div className="post-input-wrapper">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind? Share a review or thought..."
            className="post-textarea"
          />
        </div>
        
        {files.length > 0 && (
          <div className="file-preview-strip">
            {files.map((file, idx) => (
              <div key={idx} className="preview-item">
                <img src={URL.createObjectURL(file)} alt="preview" />
                <button type="button" onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))} className="remove-file">✕</button>
              </div>
            ))}
          </div>
        )}

        <div className="create-post-toolbar">
          <div className="toolbar-left">
            <label className="icon-action-btn" title="Add Images/Video">
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileChange}
                ref={fileInputRef}
                style={{ display: 'none' }}
              />
              <span className="icon"><Icon name="image" size={18} /></span>
              <span className="label">Media</span>
            </label>
            
            <div className="rating-picker">
              <span className="rating-label">Rating:</span>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((num) => (
                  <span
                    key={num}
                    className={`star-icon ${rating >= num ? 'active' : ''}`}
                    onClick={() => setRating(rating === num ? 0 : num)}
                    style={{ color: rating >= num ? theme?.primaryColor : '#e0e0e0' }}
                  >
                    <Icon name="star" size={18} filled={rating >= num} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="post-submit-btn"
            disabled={!content.trim() && files.length === 0}
            style={{ background: `linear-gradient(135deg, ${theme?.primaryColor || 'var(--primary-color)'}, var(--primary-light))` }}
          >
            Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;
