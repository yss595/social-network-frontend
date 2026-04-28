import React, { useState } from 'react';
import { login, register, getMediaUrl } from '../../services/api';
import Icon from '../Icon';

const Auth = ({ apiKey, onLogin, theme, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (isLogin) {
        const response = await login({ email: username, password });
        onLogin(response, response.accessToken);
      } else {
        const response = await register({ username, password, email });
        onLogin(response, response.accessToken);
      }
    } catch (err) {
      console.error('Auth error:', err);
      const message = err.response?.data?.message || err.message || 'Authentication failed';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card glass-card">
        {onClose ? (
          <button type="button" className="auth-close-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        ) : null}
        <div className="auth-header">
          {theme?.logoUrl ? (
            <img src={getMediaUrl(theme.logoUrl)} alt="Logo" className="auth-logo-large" />
          ) : (
            <div className="auth-icon-placeholder" style={{ background: theme?.primaryColor || 'var(--primary-color)' }}>
              <Icon name="user" size={26} style={{ color: 'white' }} />
            </div>
          )}
          <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="auth-subtitle">
            {isLogin ? 'Login to join the community' : 'Join us and start sharing'}
          </p>
        </div>

        {error && (
          <div className="auth-error-banner">
            <span className="error-icon"><Icon name="warning" size={16} /></span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form-refined">
          <div className="input-group-refined">
            <label>{isLogin ? "Email Address" : "Username"}</label>
            <input
              type="text"
              placeholder={isLogin ? "e.g. name@company.com" : "Choose a username"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div className="input-group-refined">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="e.g. name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group-refined">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="auth-submit-btn" 
            disabled={isLoading}
            style={{ background: `linear-gradient(135deg, ${theme?.primaryColor || 'var(--primary-color)'}, ${theme?.primaryLight || 'var(--primary-light)'})` }}
          >
            {isLoading ? (
              <span className="loader-small"></span>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        <div className="auth-footer-refined">
          <p>{isLogin ? "Don't have an account?" : "Already have an account?"}</p>
          <button 
            className="auth-switch-link" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            style={{ color: theme?.primaryColor || 'var(--primary-color)' }}
          >
            {isLogin ? 'Register Now' : 'Log In Instead'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
