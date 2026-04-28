// src/components/Feed/Feed.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { getFeed, createPost, togglePostLike } from '../../services/api';
import Post from '../Post/Post';
import CreatePost from '../Post/CreatePost';
import './Feed.css';

const Feed = ({ apiKey, externalId, user, theme, onPostClick, onRequireAuth }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadPosts = useCallback(async (reset = false) => {
    if (loading) return;
    
    setLoading(true);
    try {
      const newPage = reset ? 0 : page;
      const response = await getFeed(externalId, newPage, 20);
      const newPosts = response.content || [];
      
      if (reset) {
        setPosts(newPosts);
        setPage(1);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
        setPage(prev => prev + 1);
      }
      
      setHasMore(!response.last && newPosts.length > 0);
    } catch (error) {
      console.error('Failed to load feed:', error);
    } finally {
      setLoading(false);
    }
  }, [externalId, page, loading]);

  useEffect(() => {
    loadPosts(true);
  }, [externalId]);

  const handleCreatePost = async (content, files, rating) => {
    try {
      const newPost = await createPost({
        content,
        externalId,
        postType: externalId ? 'product_review' : 'comment',
        rating
      }, files);
      
      setPosts(prev => [newPost, ...prev]);
      // 如果没有帖子显示，强制刷新列表
      if (posts.length === 0) {
        loadPosts(true);
      }
      return true; // 表示成功
    } catch (error) {
      console.error('Failed to create post:', error);
      alert('Failed to post: ' + (error.response?.data?.message || error.message));
      return false; // 表示失败
    }
  };

  const handleLike = async (postId) => {
    try {
      await togglePostLike(postId);
      setPosts(prev => prev.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            likesCount: post.isLikedByCurrentUser 
              ? post.likesCount - 1 
              : post.likesCount + 1,
            isLikedByCurrentUser: !post.isLikedByCurrentUser
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  return (
    <div className="feed">
      {externalId && (
        <div style={{ marginBottom: 10, color: '#64748b', fontWeight: 700 }}>
          Scope: {externalId}
        </div>
      )}
      {user && <CreatePost onSubmit={handleCreatePost} theme={theme} />}
      {!user && (
        <div className="no-posts" style={{ marginBottom: 18 }}>
          You can read posts and comments without signing in. Sign in to write and like.
          <button
            style={{ marginLeft: 10, color: theme?.primaryColor, background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            onClick={onRequireAuth}
            type="button"
          >
            Sign in
          </button>
        </div>
      )}
      
      <div className="posts-container">
        {posts.length > 0 ? (
          posts.map(post => (
            <Post
              key={post.id}
              post={post}
              currentUser={user}
              onLike={handleLike}
              onDelete={handleDeletePost}
              theme={theme}
              onClick={() => onPostClick?.(post.id)}
              onRequireAuth={onRequireAuth}
            />
          ))
        ) : (
          !loading && <div className="no-posts">No posts yet. Be the first to share!</div>
        )}
      </div>
      
      {hasMore && (
        <button 
          className="load-more"
          onClick={() => loadPosts()}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  );
};

export default Feed;
