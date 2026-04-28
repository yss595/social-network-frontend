import React, { useState, useEffect } from 'react';
import { getComments, addComment } from '../../services/api';
import CommentItem from './CommentItem';
import Icon from '../Icon';
import './Comments.css';

const CommentSection = ({ postId, currentUser, theme, foldThreshold = 5, onRequireAuth }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const data = await getComments(postId);
      setComments(data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentChanged = () => {
    fetchComments();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() && files.length === 0) return;

    try {
      if (!currentUser) {
        onRequireAuth?.();
        return;
      }
      await addComment(postId, newComment, null, files);
      setNewComment('');
      setFiles([]);
      // 直接刷新当前列表，新评论会出现在底部
      fetchComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      alert(`Failed to add comment: ${errorMsg}`);
    }
  };

  const displayedComments = (comments.length > foldThreshold && isCollapsed)
    ? comments.slice(0, foldThreshold)
    : comments;

  return (
    <div className="comment-section">
      {currentUser ? (
        <>
          <form onSubmit={handleSubmit} className="comment-input-area">
            <div className="input-with-files">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <input 
                type="file" 
                id={`comment-file-${postId}`}
                style={{ display: 'none' }}
                onChange={(e) => setFiles(Array.from(e.target.files))}
                accept="image/*"
              />
              <label htmlFor={`comment-file-${postId}`} className="file-label"><Icon name="image" size={18} /></label>
            </div>
            <button type="submit" style={{ color: theme?.primaryColor }}>Send</button>
          </form>
          {files.length > 0 && <div className="file-preview-tag">{files.length} image(s) selected</div>}
        </>
      ) : (
        <div className="comment-input-area" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 700, color: '#64748b' }}>Comments are visible to everyone. Sign in to write.</div>
          <button type="button" onClick={onRequireAuth} style={{ color: theme?.primaryColor }}>Sign in</button>
        </div>
      )}

      {loading ? (
        <div className="loading-comments">Loading comments...</div>
      ) : (
        <div className="comments-list">
          {displayedComments.length > 0 ? (
            <>
              {displayedComments.map(comment => (
                <CommentItem 
                  key={comment.id} 
                  comment={comment} 
                  postId={postId}
                  currentUser={currentUser}
                  theme={theme}
                  onCommentChanged={handleCommentChanged}
                  foldThreshold={foldThreshold}
                  onRequireAuth={onRequireAuth}
                />
              ))}
              
              {comments.length > foldThreshold && (
                <div className="folding-controls">
                  {isCollapsed ? (
                    <button 
                      className="expand-btn" 
                      onClick={() => setIsCollapsed(false)}
                      style={{ color: theme?.primaryColor }}
                    >
                      Show {comments.length - foldThreshold} more comments
                    </button>
                  ) : (
                    <button 
                      className="collapse-btn" 
                      onClick={() => setIsCollapsed(true)}
                      style={{ color: theme?.primaryColor }}
                    >
                      Hide comments
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="no-comments">No comments yet.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
