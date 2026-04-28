import React, { useState } from 'react';
import { addComment, getMediaUrl, toggleCommentLike, deleteComment } from '../../services/api';
import Icon from '../Icon';

const CommentItem = ({ comment, postId, currentUser, theme, onCommentChanged, foldThreshold = 5, onRequireAuth }) => {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyFiles, setReplyFiles] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(true);

  const hasReplies = comment.replies && comment.replies.length > 0;
  const isRoot = !comment.parentCommentId;
  const isAdmin = currentUser && currentUser.username === 'admin';
  const isOwner = currentUser && String(currentUser.userId || currentUser.id) === String(comment.userId);
  const canDelete = isOwner || isAdmin;

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() && replyFiles.length === 0) return;

    try {
      if (!currentUser) {
        onRequireAuth?.();
        return;
      }
      await addComment(postId, replyText, comment.id, replyFiles);
      setReplyText('');
      setReplyFiles([]);
      setShowReplyInput(false);
      onCommentChanged();
    } catch (error) {
      console.error('Failed to reply:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      alert(`Failed to reply: ${errorMsg}`);
    }
  };

  const handleLike = async () => {
    try {
      if (!currentUser) {
        onRequireAuth?.();
        return;
      }
      await toggleCommentLike(comment.id);
      onCommentChanged();
    } catch (error) {
      console.error('Failed to like comment:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this comment?')) {
      try {
        await deleteComment(comment.id);
        onCommentChanged();
      } catch (error) {
        alert('Failed to delete comment');
      }
    }
  };

  // 这里的折叠逻辑只有根评论需要 (isRoot)
  const shouldFold = isRoot && (
    (foldThreshold <= 5 && comment.replies.length > 0) || 
    comment.replies.length > foldThreshold
  );

  return (
    <div className={comment.parentCommentId ? "reply-item" : "root-comment-item"}>
      <div className="comment-main">
        <div className="comment-header">
          {comment.userAvatar && (
            <img src={getMediaUrl(comment.userAvatar)} alt={comment.username} className="comment-avatar" />
          )}
          <span className="comment-username">{comment.username}</span>
          <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
        </div>
        <div className="comment-content">{comment.content}</div>
        
        {comment.media && comment.media.length > 0 && (
          <div className="comment-media">
            {comment.media.map(m => (
              <img 
                key={m.id} 
                src={getMediaUrl(m.mediaUrl)} 
                alt="comment attachment" 
                className="comment-attachment-img"
              />
            ))}
          </div>
        )}

        <div className="comment-footer">
          <button 
            className={`comment-like-btn ${comment.likedByCurrentUser ? 'active' : ''}`}
            onClick={handleLike}
            style={{ color: comment.likedByCurrentUser ? theme?.primaryColor : 'inherit' }}
          >
            <Icon name="heart" size={16} filled={comment.likedByCurrentUser} style={{ marginRight: 6 }} /> {comment.likesCount}
          </button>
          
          <button 
            className="reply-btn" 
            onClick={() => {
              if (!currentUser) {
                onRequireAuth?.();
                return;
              }
              setShowReplyInput(!showReplyInput);
            }}
            style={{ color: theme?.secondaryColor }}
          >
            Reply
          </button>

          {canDelete && (
            <button className="comment-delete-btn" onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>

        {showReplyInput && (
          <form onSubmit={handleReply} className="reply-input-area">
            <div className="input-with-files">
              <input
                type="text"
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                autoFocus
              />
              <input 
                type="file" 
                id={`reply-file-${comment.id}`}
                style={{ display: 'none' }}
                onChange={(e) => setReplyFiles(Array.from(e.target.files))}
                accept="image/*"
              />
              <label htmlFor={`reply-file-${comment.id}`} className="file-label"><Icon name="image" size={18} /></label>
            </div>
            <button type="submit" style={{ color: theme?.primaryColor }}>Post</button>
            {replyFiles.length > 0 && <div className="file-preview-tag">{replyFiles.length} selected</div>}
          </form>
        )}
      </div>

      {hasReplies && (
        <div className="replies-container">
          {shouldFold && isCollapsed ? (
            <div className="folded-replies">
              <button 
                className="expand-btn" 
                onClick={() => setIsCollapsed(false)}
                style={{ color: theme?.primaryColor }}
              >
                Show {comment.replies.length} replies
              </button>
            </div>
          ) : (
            <>
              {comment.replies.map(reply => (
                <CommentItem 
                  key={reply.id} 
                  comment={reply} 
                  postId={postId}
                  currentUser={currentUser}
                  theme={theme}
                  onCommentChanged={onCommentChanged}
                  foldThreshold={foldThreshold}
                  onRequireAuth={onRequireAuth}
                />
              ))}
              {shouldFold && (
                <button 
                  className="collapse-btn" 
                  onClick={() => setIsCollapsed(true)}
                  style={{ color: theme?.primaryColor }}
                >
                  Hide replies
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentItem;
