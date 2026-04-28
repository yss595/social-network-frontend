// src/components/Admin/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { getAdminStats, getDailyStats, deletePostAdmin, getRecentPosts, getRecentComments, deleteCommentAdmin, initializeSDK, getTheme, updateTheme, createCompany, getTodayPosts, getTodayComments, getTodayUsers } from '../../services/api';
import { generateIframeCode } from '../../utils/iframeGenerator';
import Icon from '../Icon';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const AdminDashboard = ({ apiKey }) => {
  const [stats, setStats] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  
  const [embedOptions, setEmbedOptions] = useState({
    mode: 'feed',
    externalId: '',
    width: '100%',
    height: '600',
    theme: 'light'
  });

  const [themeDraft, setThemeDraft] = useState({
    primaryColor: '#4f46e5',
    secondaryColor: '#10b981',
    logoUrl: '',
    customCss: ''
  });
  const [selectedDesignPreset, setSelectedDesignPreset] = useState('');

  const [activeTab, setActiveTab] = useState('settings'); // 'settings' or 'code'
  const [contentTab, setContentTab] = useState('posts'); // 'posts' or 'comments'
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [platformAdminSecret, setPlatformAdminSecret] = useState('');
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyDomain, setNewCompanyDomain] = useState('');
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [createCompanyError, setCreateCompanyError] = useState('');
  const [createdCompany, setCreatedCompany] = useState(null);
  const [adminPage, setAdminPage] = useState('dashboard');
  const [todayPosts, setTodayPosts] = useState([]);
  const [todayComments, setTodayComments] = useState([]);
  const [todayUsers, setTodayUsers] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    if (apiKey) {
      initializeSDK(apiKey);
      loadDashboardData();
      loadRecentPosts();
      loadRecentComments();
      loadCompanySettings();
    }
  }, [apiKey]);

  const buildDarkCustomCss = () => {
    return `
.theme-wrapper{
  --bg-main:#0b1020;
  --card-bg:rgba(15,23,42,0.92);
  --text-main:#e2e8f0;
  --text-muted:#94a3b8;
  --border-color:rgba(148,163,184,0.18);
}
.theme-wrapper,.theme-wrapper .social-network-embedded,.theme-wrapper .social-network-content{
  background:var(--bg-main);
  color:var(--text-main);
}
.theme-wrapper .social-network-header{
  background:rgba(15,23,42,0.7) !important;
  border-bottom-color:var(--border-color) !important;
}
.theme-wrapper .post-card,
.theme-wrapper .create-post-card,
.theme-wrapper .root-comment-item,
.theme-wrapper .reply-item,
.theme-wrapper .comment-input-area,
.theme-wrapper .glass-card,
.theme-wrapper .auth-card,
.theme-wrapper .profile-card,
.theme-wrapper .admin-section-card{
  background:var(--card-bg) !important;
  border-color:var(--border-color) !important;
}
.theme-wrapper input,
.theme-wrapper textarea,
.theme-wrapper .post-textarea{
  color:var(--text-main) !important;
}
.theme-wrapper input::placeholder,
.theme-wrapper textarea::placeholder,
.theme-wrapper .post-textarea::placeholder{
  color:var(--text-muted) !important;
}
.theme-wrapper .post-date,
.theme-wrapper .comment-date,
.theme-wrapper .field-desc,
.theme-wrapper .stat-label,
.theme-wrapper .post-date-small{
  color:var(--text-muted) !important;
}
.theme-wrapper .post-divider{
  background:var(--border-color) !important;
}
.theme-wrapper .footer-btn:hover{
  background:rgba(148,163,184,0.12) !important;
}
`.trim();
  };

  const DESIGN_PRESETS = [
    {
      id: 'light-blue',
      label: 'Light · Blue',
      mode: 'light',
      primaryColor: '#3b82f6',
      secondaryColor: '#60a5fa',
      customCss: ''
    },
    {
      id: 'light-red',
      label: 'Light · Red',
      mode: 'light',
      primaryColor: '#ef4444',
      secondaryColor: '#fb7185',
      customCss: ''
    },
    {
      id: 'light-green',
      label: 'Light · Green',
      mode: 'light',
      primaryColor: '#10b981',
      secondaryColor: '#34d399',
      customCss: ''
    },
    {
      id: 'dark-blue',
      label: 'Dark · Blue',
      mode: 'dark',
      primaryColor: '#3b82f6',
      secondaryColor: '#60a5fa',
      customCss: buildDarkCustomCss()
    },
    {
      id: 'dark-red',
      label: 'Dark · Red',
      mode: 'dark',
      primaryColor: '#ef4444',
      secondaryColor: '#fb7185',
      customCss: buildDarkCustomCss()
    },
    {
      id: 'dark-green',
      label: 'Dark · Green',
      mode: 'dark',
      primaryColor: '#10b981',
      secondaryColor: '#34d399',
      customCss: buildDarkCustomCss()
    }
  ];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('adminPage') || 'dashboard';
    setAdminPage(page);
  }, []);

  const loadCompanySettings = async () => {
    try {
      const themeData = await getTheme(apiKey);
      setEmbedOptions({
        mode: themeData.defaultEmbedMode || 'feed',
        externalId: '',
        width: themeData.defaultWidth || '100%',
        height: themeData.defaultHeight || '600',
        theme: themeData.defaultTheme || 'light'
      });

      setThemeDraft({
        primaryColor: themeData.primaryColor || '#4f46e5',
        secondaryColor: themeData.secondaryColor || '#10b981',
        logoUrl: themeData.logoUrl || '',
        customCss: themeData.customCss || ''
      });

      const matched = DESIGN_PRESETS.find((p) => {
        const cssA = (p.customCss || '').trim();
        const cssB = (themeData.customCss || '').trim();
        return (
          p.primaryColor === (themeData.primaryColor || '#4f46e5') &&
          p.secondaryColor === (themeData.secondaryColor || '#10b981') &&
          p.mode === (themeData.defaultTheme || 'light') &&
          cssA === cssB
        );
      });
      setSelectedDesignPreset(matched?.id || '');
    } catch (error) {
      console.error('Failed to load company settings:', error);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveMessage('');
    try {
      await updateTheme(apiKey, {
        primaryColor: themeDraft.primaryColor,
        secondaryColor: themeDraft.secondaryColor,
        logoUrl: themeDraft.logoUrl,
        customCss: themeDraft.customCss,
        defaultEmbedMode: embedOptions.mode,
        defaultWidth: embedOptions.width,
        defaultHeight: embedOptions.height,
        defaultTheme: embedOptions.theme
      });
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveMessage('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const loadRecentPosts = async () => {
    try {
      const data = await getRecentPosts();
      setPosts(data);
    } catch (error) {
      console.error('Failed to load recent posts:', error);
    }
  };

  const loadRecentComments = async () => {
    try {
      const data = await getRecentComments();
      setComments(data);
    } catch (error) {
      console.error('Failed to load recent comments:', error);
    }
  };

  useEffect(() => {
    if (apiKey) {
      loadDailyStatsData();
    }
  }, [dateRange, apiKey]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminStats();
      setStats(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load stats:', err);
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
      const msg = serverMessage || err?.message || 'Unknown error';
      setError(status ? `(${status}) ${msg}` : msg);
      setLoading(false);
    }
  };

  const loadDailyStatsData = async () => {
    try {
      const data = await getDailyStats(dateRange.startDate, dateRange.endDate);
      setDailyData(data);
    } catch (error) {
      console.error('Failed to load daily stats:', error);
    }
  };

  const navigateAdminPage = async (page) => {
    const params = new URLSearchParams(window.location.search);
    if (page === 'dashboard') {
      params.delete('adminPage');
    } else {
      params.set('adminPage', page);
    }
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
    setAdminPage(page);
    setPageError('');

    if (page === 'today-posts') {
      setPageLoading(true);
      try {
        const data = await getTodayPosts();
        setTodayPosts(data);
      } catch (err) {
        const status = err?.response?.status;
        const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
        const msg = serverMessage || err?.message || 'Failed to load today posts';
        setPageError(status ? `(${status}) ${msg}` : msg);
      } finally {
        setPageLoading(false);
      }
    }

    if (page === 'today-comments') {
      setPageLoading(true);
      try {
        const data = await getTodayComments();
        setTodayComments(data);
      } catch (err) {
        const status = err?.response?.status;
        const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
        const msg = serverMessage || err?.message || 'Failed to load today comments';
        setPageError(status ? `(${status}) ${msg}` : msg);
      } finally {
        setPageLoading(false);
      }
    }

    if (page === 'today-users') {
      setPageLoading(true);
      try {
        const data = await getTodayUsers();
        setTodayUsers(data);
      } catch (err) {
        const status = err?.response?.status;
        const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
        const msg = serverMessage || err?.message || 'Failed to load today users';
        setPageError(status ? `(${status}) ${msg}` : msg);
      } finally {
        setPageLoading(false);
      }
    }
  };

  const handleCreateCompany = async () => {
    setCreatingCompany(true);
    setCreateCompanyError('');
    setCreatedCompany(null);
    try {
      const resp = await createCompany(platformAdminSecret, {
        companyName: newCompanyName,
        domain: newCompanyDomain || null
      });
      setCreatedCompany(resp);
    } catch (err) {
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
      const msg = serverMessage || err?.message || 'Failed to create company';
      setCreateCompanyError(status ? `(${status}) ${msg}` : msg);
    } finally {
      setCreatingCompany(false);
    }
  };

  const handleOptionChange = (key, value) => {
    setEmbedOptions((prev) => {
      const next = { ...prev, [key]: value };
      const code = generateIframeCode(apiKey, next);
      setGeneratedCode(code);
      return next;
    });
  };

  const applyDesignPreset = (preset) => {
    setSelectedDesignPreset(preset.id);
    setThemeDraft((prev) => ({
      ...prev,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      customCss: preset.customCss
    }));
    handleOptionChange('theme', preset.mode);
  };

  useEffect(() => {
    if (apiKey) {
      const code = generateIframeCode(apiKey, embedOptions);
      setGeneratedCode(code);
    }
  }, [apiKey]);

  if (loading) return (
    <div className="admin-loading-container">
      <div className="admin-loading">Loading stats...</div>
    </div>
  );

  if (error) return (
    <div className="admin-error-container">
      <div className="admin-error-message">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={loadDashboardData} className="retry-button">Retry</button>
      </div>
    </div>
  );

  if (!stats) return <div className="admin-loading">No statistics available.</div>;

  if (adminPage !== 'dashboard') {
    return (
      <div className="admin-dashboard-container">
        <div className="admin-section-card">
          <div className="card-header-with-tabs">
            <h2>
              {adminPage === 'today-posts' ? "Today's Posts" : adminPage === 'today-comments' ? "Today's Comments" : "Today's Users"}
            </h2>
            <div className="tab-switcher">
              <button className="tab-btn active" onClick={() => navigateAdminPage('dashboard')}>Back</button>
            </div>
          </div>

          {pageLoading ? (
            <div className="admin-loading">Loading...</div>
          ) : pageError ? (
            <div className="empty-state">{pageError}</div>
          ) : (
            <>
              {adminPage === 'today-posts' && (
                todayPosts.length > 0 ? (
                  <div className="admin-mini-list">
                    {todayPosts.map((p) => (
                      <div key={p.id} className="admin-post-item-compact">
                        <div className="post-info-left">
                          <strong>{p.username}</strong>
                          <p>{p.content?.substring(0, 120)}{p.content && p.content.length > 120 ? '...' : ''}</p>
                          <span className="post-date-small">{new Date(p.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">No posts today.</div>
                )
              )}

              {adminPage === 'today-comments' && (
                todayComments.length > 0 ? (
                  <div className="admin-mini-list">
                    {todayComments.map((c) => (
                      <div key={c.id} className="admin-post-item-compact">
                        <div className="post-info-left">
                          <strong>{c.username}</strong>
                          <p>{c.content?.substring(0, 120)}{c.content && c.content.length > 120 ? '...' : ''}</p>
                          <span className="post-date-small">{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">No comments today.</div>
                )
              )}

              {adminPage === 'today-users' && (
                todayUsers.length > 0 ? (
                  <div className="admin-mini-list">
                    {todayUsers.map((u) => (
                      <div key={u.id} className="admin-post-item-compact">
                        <div className="post-info-left">
                          <strong>{u.username}</strong>
                          <p>{u.email || ''}</p>
                          <span className="post-date-small">{u.createdAt ? new Date(u.createdAt).toLocaleString() : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">No new users today.</div>
                )
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-container">
      <div className="admin-header-main">
        <div className="header-with-badge">
          <h1>Admin Dashboard</h1>
          <span className="admin-badge">Company Portal</span>
        </div>
        
        {/* 今日概览卡片 */}
        <div className="stats-row-label">Today's Overview</div>
        <div className="stats-grid-refined today-stats">
          <div className="stat-card-mini" role="button" tabIndex={0} onClick={() => navigateAdminPage('today-posts')}>
            <div className="stat-icon-bg posts"><Icon name="post" size={20} /></div>
            <div className="stat-info">
              <span className="stat-value-small">{stats.todayPosts}</span>
              <span className="stat-label-small">New Posts</span>
            </div>
          </div>
          <div className="stat-card-mini" role="button" tabIndex={0} onClick={() => navigateAdminPage('today-comments')}>
            <div className="stat-icon-bg comments"><Icon name="comment" size={20} /></div>
            <div className="stat-info">
              <span className="stat-value-small">{stats.todayComments}</span>
              <span className="stat-label-small">New Comments</span>
            </div>
          </div>
          <div className="stat-card-mini" role="button" tabIndex={0} onClick={() => navigateAdminPage('today-users')}>
            <div className="stat-icon-bg users"><Icon name="user" size={20} /></div>
            <div className="stat-info">
              <span className="stat-value-small">{stats.todayUsers}</span>
              <span className="stat-label-small">New Users</span>
            </div>
          </div>
        </div>

        <div className="stats-row-label">All-time Totals</div>
        <div className="stats-grid-refined">
          <div className="stat-card-new">
            <span className="stat-label">Total Users</span>
            <span className="stat-value">{stats.totalUsers}</span>
          </div>
          <div className="stat-card-new">
            <span className="stat-label">Total Posts</span>
            <span className="stat-value">{stats.totalPosts}</span>
          </div>
          <div className="stat-card-new">
            <span className="stat-label">Total Comments</span>
            <span className="stat-value">{stats.totalComments}</span>
          </div>
          <div className="stat-card-new">
            <span className="stat-label">Total Likes</span>
            <span className="stat-value">{stats.totalLikes}</span>
          </div>
          <div className="stat-card-new">
            <span className="stat-label">Engagement Rate</span>
            <span className="stat-value">{stats.engagementRate}%</span>
          </div>
        </div>
      </div>
      
      {/* 图表区域 */}
      <div className="admin-section-card">
        <h2>Daily Activity Trends</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis 
                dataKey="date" 
                tick={{fontSize: 12}} 
                tickFormatter={(str) => str.split('-').slice(1).join('/')}
              />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Legend verticalAlign="top" height={36}/>
              <Line type="monotone" dataKey="posts" name="Posts" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="comments" name="Comments" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="admin-two-col-grid">
        {/* 代码生成器 (参考 VK 风格) */}
        <div className="admin-section-card widget-config-card">
          <div className="card-header-with-tabs">
            <h2>Widget Configuration</h2>
            <div className="tab-switcher">
              <button 
                className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                Settings
              </button>
              <button 
                className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
                onClick={() => setActiveTab('code')}
              >
                Get Code
              </button>
              <button 
                className={`tab-btn ${activeTab === 'createCompany' ? 'active' : ''}`}
                onClick={() => setActiveTab('createCompany')}
              >
                Create Company
              </button>
            </div>
          </div>

          <div className="tab-content-refined">
            {activeTab === 'settings' ? (
              <div className="generator-refined">
                <div className="form-group-row">
                  <div className="form-group">
                    <label>Embed Mode</label>
                    <select 
                      value={embedOptions.mode} 
                      onChange={(e) => handleOptionChange('mode', e.target.value)}
                    >
                      <option value="feed">Full Community Feed</option>
                      <option value="comments">Single Page Comments</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Theme</label>
                    <select 
                      value={embedOptions.theme} 
                      onChange={(e) => handleOptionChange('theme', e.target.value)}
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Design Presets</label>
                  <p className="field-desc">Pick one of 6 ready-made designs (light/dark × blue/red/green)</p>
                  <div className="design-presets-grid">
                    {DESIGN_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`design-preset-tile ${selectedDesignPreset === preset.id ? 'active' : ''}`}
                        onClick={() => applyDesignPreset(preset)}
                      >
                        <div
                          className="design-preset-swatch"
                          style={{
                            background: preset.mode === 'dark' ? '#0b1020' : '#ffffff',
                            borderColor: preset.primaryColor
                          }}
                        >
                          <span className="swatch-dot" style={{ background: preset.primaryColor }} />
                          <span className="swatch-dot" style={{ background: preset.secondaryColor }} />
                        </div>
                        <div className="design-preset-label">{preset.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="form-group">
                  <label>External ID (Optional)</label>
                  <p className="field-desc">Identify comments for a specific product or page</p>
                  <input 
                    type="text" 
                    placeholder="e.g. product_123"
                    value={embedOptions.externalId}
                    onChange={(e) => handleOptionChange('externalId', e.target.value)}
                  />
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label>Width</label>
                    <input 
                      type="text" 
                      value={embedOptions.width}
                      onChange={(e) => handleOptionChange('width', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Height</label>
                    <input 
                      type="number" 
                      value={embedOptions.height}
                      onChange={(e) => handleOptionChange('height', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="live-preview-hint">
                  <p>Changes are applied instantly to the generated code.</p>
                </div>

                <div className="admin-actions-row">
                  <button 
                    className="btn-save-settings" 
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save Settings'}
                  </button>
                  {saveMessage && <span className={`save-msg ${saveMessage.includes('Failed') ? 'error' : 'success'}`}>{saveMessage}</span>}
                </div>
              </div>
            ) : activeTab === 'code' ? (
              <div className="code-output-wrapper">
                <p className="code-desc">Copy this code and paste it into your website's HTML:</p>
                <div className="code-box">
                  <pre><code>{generatedCode}</code></pre>
                  <button className="copy-overlay-btn" onClick={() => {
                    navigator.clipboard.writeText(generatedCode);
                    alert('Copied to clipboard!');
                  }}>
                    Copy Code
                  </button>
                </div>
              </div>
            ) : (
              <div className="generator-refined">
                <div className="form-group">
                  <label>Platform Admin Secret</label>
                  <input
                    type="password"
                    value={platformAdminSecret}
                    onChange={(e) => setPlatformAdminSecret(e.target.value)}
                    placeholder="Enter platform admin secret"
                  />
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label>Company Name</label>
                    <input
                      type="text"
                      value={newCompanyName}
                      onChange={(e) => setNewCompanyName(e.target.value)}
                      placeholder="e.g. Acme Inc"
                    />
                  </div>
                  <div className="form-group">
                    <label>Domain (Optional)</label>
                    <input
                      type="text"
                      value={newCompanyDomain}
                      onChange={(e) => setNewCompanyDomain(e.target.value)}
                      placeholder="e.g. acme.com"
                    />
                  </div>
                </div>

                <div className="admin-actions-row">
                  <button
                    className="btn-save-settings"
                    onClick={handleCreateCompany}
                    disabled={creatingCompany || !platformAdminSecret.trim() || !newCompanyName.trim()}
                  >
                    {creatingCompany ? 'Creating...' : 'Create Company'}
                  </button>
                  {createCompanyError && <span className="save-msg error">{createCompanyError}</span>}
                </div>

                {createdCompany?.apiKey && (
                  <div className="code-output-wrapper">
                    <p className="code-desc">API Key created. Copy and use it in your embed/admin URLs:</p>
                    <div className="code-box">
                      <pre><code>{createdCompany.apiKey}</code></pre>
                      <button
                        className="copy-overlay-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(createdCompany.apiKey);
                          alert('Copied to clipboard!');
                        }}
                      >
                        Copy API Key
                      </button>
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <div className="code-box" style={{ background: '#0f172a' }}>
                        <pre><code>{`${window.location.origin}/?apiKey=${createdCompany.apiKey}&mode=feed`}</code></pre>
                        <button
                          className="copy-overlay-btn"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/?apiKey=${createdCompany.apiKey}&mode=feed`);
                            alert('Copied to clipboard!');
                          }}
                        >
                          Copy Embed URL
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: 12 }}>
                      <div className="code-box" style={{ background: '#0b1220' }}>
                        <pre><code>{`${window.location.origin}/?apiKey=${createdCompany.apiKey}&admin=true`}</code></pre>
                        <button
                          className="copy-overlay-btn"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/?apiKey=${createdCompany.apiKey}&admin=true`);
                            alert('Copied to clipboard!');
                          }}
                        >
                          Copy Admin URL
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 内容管理列表 */}
        <div className="admin-section-card content-manage-card">
          <div className="card-header-with-tabs">
            <h2>Recent Content</h2>
            <div className="tab-switcher">
              <button 
                className={`tab-btn ${contentTab === 'posts' ? 'active' : ''}`}
                onClick={() => setContentTab('posts')}
              >
                Posts
              </button>
              <button 
                className={`tab-btn ${contentTab === 'comments' ? 'active' : ''}`}
                onClick={() => setContentTab('comments')}
              >
                Comments
              </button>
            </div>
          </div>

          <div className="admin-posts-scroll">
            {contentTab === 'posts' ? (
              posts.length > 0 ? (
                <div className="admin-mini-list">
                  {posts.map(post => (
                    <div key={post.id} className="admin-post-item-compact">
                      <div className="post-info-left">
                        <strong>{post.username}</strong>
                        <p>{post.content?.substring(0, 60)}...</p>
                        <span className="post-date-small">{new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                      <button 
                        className="btn-delete-icon"
                        onClick={async () => {
                          if (window.confirm('Are you sure you want to delete this post?')) {
                            await deletePostAdmin(post.id);
                            loadRecentPosts();
                            loadDashboardData();
                          }
                        }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No recent posts found.</div>
              )
            ) : (
              comments.length > 0 ? (
                <div className="admin-mini-list">
                  {comments.map(comment => (
                    <div key={comment.id} className="admin-post-item-compact">
                      <div className="post-info-left">
                        <strong>{comment.username}</strong>
                        <p>{comment.content?.substring(0, 60)}...</p>
                        <span className="post-date-small">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <button 
                        className="btn-delete-icon"
                        onClick={async () => {
                          if (window.confirm('Are you sure you want to delete this comment?')) {
                            await deleteCommentAdmin(comment.id);
                            loadRecentComments();
                            loadDashboardData();
                          }
                        }}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">No recent comments found.</div>
              )
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
