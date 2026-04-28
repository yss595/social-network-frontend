import React, { useState, useEffect } from 'react';
import { getFeed, createPost, toggleCommentLike, deletePost } from '../../services/api';

const Comments = ({ apiKey, externalId, user, theme, onRequireAuth }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchComments();
  }, [externalId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      setError('');
      setComments([]);
      // Используем getFeed с фильтром по externalId, так как в нашей модели комментарии - это тоже посты с привязкой к externalId объекта (товара/статьи)
      const data = await getFeed(externalId);
      setComments(data.content);
    } catch (error) {
      console.error('Error fetching comments:', error);
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
      const msg = serverMessage || error?.message || 'Failed to load comments';
      setError(status ? `(${status}) ${msg}` : msg);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      if (!user) {
        onRequireAuth?.();
        return;
      }
      const postData = {
        content: newComment,
        postType: 'COMMENT',
        externalId: externalId
      };
      await createPost(postData);
      setNewComment('');
      fetchComments();
    } catch (error) {
      console.error('Error creating comment:', error);
    }
  };

  const handleLike = async (commentId) => {
    try {
      if (!user) {
        onRequireAuth?.();
        return;
      }
      await toggleCommentLike(commentId);
      fetchComments();
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleDelete = async (postId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await deletePost(postId);
        fetchComments();
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  return (
    <div className="comments-section">
      <h3>Comments</h3>
      {externalId && (
        <div style={{ marginBottom: 10, color: '#64748b', fontWeight: 700 }}>
          Thread: {externalId}
        </div>
      )}
      {user ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            required
          />
          <button type="submit" style={{ backgroundColor: theme?.primaryColor }}>
            Send
          </button>
        </form>
      ) : (
        <div style={{ marginBottom: 14, color: '#64748b', fontWeight: 600 }}>
          Comments are visible to everyone. Sign in to write.
          <button
            style={{ marginLeft: 10, color: theme?.primaryColor, background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 800 }}
            onClick={onRequireAuth}
            type="button"
          >
            Sign in
          </button>
        </div>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div style={{ color: '#ef4444', fontWeight: 700 }}>{error}</div>
      ) : (
        <div className="comments-list">
          {comments.map(comment => (
            <div key={comment.id} className="comment-item">
              <div className="comment-header">
                <strong>{comment.username}</strong>
                <span>{new Date(comment.createdAt).toLocaleString()}</span>
              </div>
              <p>{comment.content}</p>
              <div className="comment-actions">
                <button onClick={() => handleLike(comment.id)}>
                  Like ({comment.likesCount})
                </button>
                {user && user.id === comment.userId && (
                  <button onClick={() => handleDelete(comment.id)} className="delete-btn">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Comments;
