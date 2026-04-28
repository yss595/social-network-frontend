import React, { useState, useEffect } from 'react';
import { getPost, togglePostLike } from '../../services/api';
import Post from '../Post/Post';
import './Feed.css';

const SinglePost = ({ apiKey, postId, user, theme, onRequireAuth }) => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const data = await getPost(postId);
      setPost(data);
    } catch (error) {
      console.error('Error fetching single post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      await togglePostLike(post.id);
      setPost(prev => ({
        ...prev,
        likesCount: prev.isLikedByCurrentUser ? prev.likesCount - 1 : prev.likesCount + 1,
        isLikedByCurrentUser: !prev.isLikedByCurrentUser
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleDelete = () => {
    // 详情页删除后通常返回主页，这里交给父组件处理或刷新
    window.location.href = window.location.pathname + `?apiKey=${apiKey}`;
  };

  if (loading) return <div className="loading">Loading post...</div>;
  if (!post) return <div className="error">Post not found</div>;

  return (
    <div className="single-post-view">
      <Post 
        post={post}
        currentUser={user}
        onLike={handleLike}
        onDelete={handleDelete}
        theme={theme}
        isDetailView={true}
        onRequireAuth={onRequireAuth}
      />
    </div>
  );
};

export default SinglePost;
