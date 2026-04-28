import React, { useState } from 'react';
import { getMediaUrl, deletePost } from '../../services/api';
import CommentSection from '../Comments/CommentSection';
import Icon from '../Icon';

const Post = ({ post, currentUser, onLike, theme, onDelete, onClick, isDetailView = false, onRequireAuth }) => {
  const [showComments, setShowComments] = useState(isDetailView);
  const isAdmin = currentUser && currentUser.username === 'admin';
  const isOwner = currentUser && String(currentUser.userId || currentUser.id) === String(post.userId);
  const canDelete = isOwner || isAdmin;

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(post.id);
        if (onDelete) {
          onDelete(post.id);
        } else {
          // 如果没有传递 onDelete，可能需要其他方式刷新，但通常 Feed 会传递
          window.location.reload(); 
        }
      } catch (error) {
        alert('Failed to delete post');
      }
    }
  };

  return (
    <div className="post-card">
      <div className="post-header" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
        <div className="user-info">
          <div className="avatar-container">
            {post.userAvatar ? (
              <img src={getMediaUrl(post.userAvatar)} alt={post.username} className="user-avatar" />
            ) : (
              <div className="avatar-placeholder" style={{ backgroundColor: theme?.primaryColor + '20', color: theme?.primaryColor }}>
                {post.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="meta-info">
            <span className="username">{post.username}</span>
            <div className="post-meta-row">
              <span className="post-date">{new Date(post.createdAt).toLocaleString()}</span>
              {post.rating > 0 && (
                <div className="post-rating-display">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span 
                      key={star} 
                      className="star-small" 
                      style={{ color: star <= post.rating ? theme?.primaryColor : '#ddd' }}
                    >
                      <Icon name="star" size={12} filled={star <= post.rating} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="header-right">
          {canDelete && (
            <button className="delete-post-btn-minimal" onClick={handleDelete} title="Delete post">
              <span className="trash-icon"><Icon name="trash" size={16} /></span>
            </button>
          )}
        </div>
      </div>
      
      <div className="post-body" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
        <div className="post-text-content">{post.content}</div>
        {post.media && post.media.length > 0 && (
          <div className={`post-media-layout media-${Math.min(post.media.length, 4)}`}>
            {post.media.map((m, idx) => (
              m.mediaType === 'image' ? (
                <div key={idx} className="media-item">
                  <img src={getMediaUrl(m.mediaUrl)} alt="Post attachment" className="post-image" />
                </div>
              ) : (
                <div key={idx} className="media-item">
                  <video src={getMediaUrl(m.mediaUrl)} controls className="post-video" />
                </div>
              )
            ))}
          </div>
        )}
      </div>

      <div className="post-divider"></div>

      <div className="post-footer">
        <div className="footer-actions">
          <button 
            className={`footer-btn like-btn ${post.isLikedByCurrentUser ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              if (!currentUser) {
                onRequireAuth?.();
                return;
              }
              onLike(post.id);
            }}
            style={{ color: post.isLikedByCurrentUser ? theme?.primaryColor : 'inherit' }}
          >
            <span className="icon"><Icon name="heart" size={18} filled={post.isLikedByCurrentUser} /></span>
            <span className="count">{post.likesCount}</span>
          </button>
          
          <button 
            className="footer-btn comment-btn"
            onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
          >
            <span className="icon"><Icon name="comment" size={18} /></span>
            <span className="count">{post.commentsCount}</span>
          </button>
        </div>
      </div>

      {showComments && (
        <div className="comments-section-expanded" onClick={(e) => e.stopPropagation()}>
          <CommentSection 
            postId={post.id} 
            currentUser={currentUser} 
            theme={theme} 
            foldThreshold={isDetailView ? 10 : 3}
            onRequireAuth={onRequireAuth}
          />
        </div>
      )}
    </div>
  );
};

export default Post;
