import React, { useEffect, useRef, useState } from 'react';
import { ThemeProvider } from './ThemeContext';
import Feed from './Feed/Feed';
import Auth from './Auth/Auth';
import Comments from './Feed/Comments';
import SinglePost from './Feed/SinglePost';
import Profile from './Auth/Profile';
import { getTheme, initializeSDK, updateProfile } from '../services/api';
import Icon from './Icon';

const EmbeddedSocialNetwork = ({ 
  apiKey, 
  externalId: initialExternalId, 
  mode: initialMode = 'feed', // 'feed', 'comments', 'single-post'
  postId: initialPostId,
  onEvent 
}) => {
  const initialExternalIdRef = useRef(initialExternalId);
  const parentOriginRef = useRef('*');
  const hostAuthModeRef = useRef(false);
  const [theme, setTheme] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState(initialMode);
  const [postId, setPostId] = useState(initialPostId);
  const [externalId, setExternalId] = useState(initialExternalId);
  const [showProfile, setShowProfile] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get('parentOrigin');
      if (explicit && explicit.trim()) {
        parentOriginRef.current = new URL(explicit).origin;
        return;
      }
      if (document.referrer) {
        parentOriginRef.current = new URL(document.referrer).origin;
      } else {
        parentOriginRef.current = '*';
      }
    } catch {
      parentOriginRef.current = '*';
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    hostAuthModeRef.current = !!(window.parent && window.parent !== window);
  }, []);

  useEffect(() => {
    initialExternalIdRef.current = initialExternalId;
    setMode(initialMode);
    setPostId(initialPostId);
    setExternalId(initialExternalId);
    setShowProfile(false);
  }, [initialMode, initialPostId, initialExternalId]);

  useEffect(() => {
    // Инициализация SDK
    initializeSDK(apiKey);
    
    // Загружаем тему компании
    loadTheme();
    
    // Проверяем авторизацию
    checkAuth();
  }, [apiKey]);

  const postToParent = (data) => {
    if (typeof window === 'undefined') return;
    if (!window.parent || window.parent === window) return;
    const targetOrigin = parentOriginRef.current || '*';
    try {
      window.parent.postMessage(data, targetOrigin === 'null' ? '*' : targetOrigin);
    } catch {
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.parent || window.parent === window) return;

    const targetOrigin = parentOriginRef.current || '*';

    const post = (data) => {
      try {
        window.parent.postMessage(data, targetOrigin === 'null' ? '*' : targetOrigin);
      } catch {
      }
    };

    const onMessage = (event) => {
      const origin = parentOriginRef.current || '*';
      if (origin !== '*' && event.origin !== origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'social:auth') {
        const token = data.payload?.token;
        const u = data.payload?.user;
        if (typeof token === 'string' && token.trim()) {
          localStorage.setItem('access_token', token);
        }
        if (u && typeof u === 'object') {
          localStorage.setItem('user', JSON.stringify(u));
        }
        setAuthOpen(false);
        checkAuth();
        onEvent?.('sso_login', u);
      }

      if (data.type === 'social:logout') {
        handleLogout();
      }

      if (data.type === 'social:updateUser') {
        const nextUser = data.payload?.user;
        if (nextUser && typeof nextUser === 'object') {
          setUser((prev) => {
            const merged = { ...(prev || {}), ...nextUser };
            try {
              localStorage.setItem('user', JSON.stringify(merged));
            } catch {
            }
            return merged;
          });
        }

        if (data.payload?.persist && typeof nextUser?.username === 'string') {
          const email = typeof nextUser?.email === 'string' ? nextUser.email : user?.email;
          if (typeof email === 'string' && email.trim()) {
            const formData = new FormData();
            formData.append('username', nextUser.username);
            formData.append('email', email);
            formData.append('bio', user?.bio || '');
            formData.append('location', user?.location || '');
            formData.append('website', user?.website || '');

            updateProfile(formData)
              .then((resp) => {
                if (resp && typeof resp === 'object') {
                  setUser((prev) => {
                    const merged = { ...(prev || {}), ...resp };
                    try {
                      localStorage.setItem('user', JSON.stringify(merged));
                    } catch {
                    }
                    return merged;
                  });
                }
              })
              .catch(() => {
              });
          }
        }
      }

      if (data.type === 'social:setExternalId') {
        setExternalId(data.payload?.externalId ?? null);
      }
    };

    window.addEventListener('message', onMessage);
    post({ type: 'social:ready', payload: { apiKey } });

    return () => window.removeEventListener('message', onMessage);
  }, [apiKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.parent || window.parent === window) return;

    const targetOrigin = parentOriginRef.current || '*';
    let raf = 0;

    const sendHeight = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const height = Math.max(
          320,
          Math.ceil(document.documentElement?.scrollHeight || document.body?.scrollHeight || 0)
        );
        try {
          window.parent.postMessage({ type: 'social:height', payload: { height } }, targetOrigin === 'null' ? '*' : targetOrigin);
        } catch {
        }
      });
    };

    let ro;
    try {
      ro = new ResizeObserver(() => sendHeight());
      if (document.body) ro.observe(document.body);
    } catch {
      ro = null;
    }

    sendHeight();
    window.addEventListener('load', sendHeight);

    return () => {
      window.removeEventListener('load', sendHeight);
      if (ro) ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const loadTheme = async () => {
    try {
      const themeData = await getTheme(apiKey);
      setTheme(themeData);
      
      // Применяем кастомные стили
      if (themeData.customCss) {
        const style = document.createElement('style');
        style.id = 'company-custom-css';
        style.textContent = themeData.customCss;
        const existingStyle = document.getElementById('company-custom-css');
        if (existingStyle) {
          existingStyle.remove();
        }
        document.head.appendChild(style);
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
      // Default theme if error
      setTheme({
        primaryColor: '#007bff',
        secondaryColor: '#6c757d'
      });
    }
  };

  const checkAuth = () => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    if (!token || token === 'undefined' || !userData || userData === 'undefined') {
      if (token) {
        localStorage.removeItem('access_token');
      }
      if (userData) {
        localStorage.removeItem('user');
      }
      setIsAuthenticated(false);
      setUser(null);
      return;
    }

    try {
      const parsed = JSON.parse(userData);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid user data');
      }
      setIsAuthenticated(true);
      setUser(parsed);
    } catch (e) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  const handleLogin = (userData, token) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
    setAuthOpen(false);
    onEvent?.('login', userData);
  };

  const handleLogout = () => {
    if (hostAuthModeRef.current) {
      postToParent({ type: 'social:logout', payload: { source: 'widget' } });
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    setShowProfile(false);
    onEvent?.('logout');
  };

  const requireAuth = () => {
    if (hostAuthModeRef.current) {
      postToParent({ type: 'social:requireAuth', payload: { reason: 'action' } });
    }
    setAuthOpen(true);
  };

  const navigateToFeed = () => {
    setMode('feed');
    setPostId(null);
    setExternalId(initialExternalIdRef.current ?? null);
    setShowProfile(false);
  };

  const navigateToPost = (id) => {
    setPostId(id);
    setMode('single-post');
    setShowProfile(false);
  };

  const navigateToProfile = () => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }
    setShowProfile(true);
  };

  if (!theme) {
    return <div>Loading...</div>;
  }

  return (
    <ThemeProvider theme={theme}>
      <div className="social-network-embedded">
        {authOpen && (
          <Auth
            apiKey={apiKey}
            onLogin={handleLogin}
            onClose={() => setAuthOpen(false)}
            theme={theme}
          />
        )}

        <div className="social-network-content">
          <div className="social-network-header" style={{ borderColor: theme.primaryColor }}>
            <div className="header-left">
              <button className="home-btn" onClick={navigateToFeed} style={{ color: theme.primaryColor }}>
                <Icon name="home" size={18} style={{ marginRight: 8 }} /> Home
              </button>
            </div>
            <div className="user-info">
              {isAuthenticated && user ? (
                <>
                  <span onClick={navigateToProfile} className="username-display">
                    {user.username}
                  </span>
                  <button onClick={handleLogout} className="logout-btn">Logout</button>
                </>
              ) : (
                <button onClick={requireAuth} className="logout-btn">Sign in</button>
              )}
            </div>
          </div>

          {showProfile && isAuthenticated && user ? (
            <Profile
              user={user}
              theme={theme}
              onUpdate={(updatedUser) => {
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
              }}
            />
          ) : (
            <>
              {mode === 'feed' && (
                <Feed
                  apiKey={apiKey}
                  externalId={externalId}
                  user={user}
                  theme={theme}
                  onPostClick={navigateToPost}
                  onRequireAuth={requireAuth}
                />
              )}
              {mode === 'comments' && (
                <Comments
                  apiKey={apiKey}
                  externalId={externalId}
                  user={user}
                  theme={theme}
                  onRequireAuth={requireAuth}
                />
              )}
              {mode === 'single-post' && (
                <SinglePost
                  apiKey={apiKey}
                  postId={postId}
                  user={user}
                  theme={theme}
                  onRequireAuth={requireAuth}
                />
              )}
            </>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
};

export default EmbeddedSocialNetwork;
