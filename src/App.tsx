import React, { useEffect, useState } from 'react';
import './App.css';
import EmbeddedSocialNetwork from './components/EmbeddedSocialNetwork';
import AdminDashboard from './components/Admin/Dashboard';
import Icon from './components/Icon';
import { initializeSDK, devCreateCompany } from './services/api';

function App() {
  const [params, setParams] = useState(new URLSearchParams(window.location.search));
  const [devCompanyName, setDevCompanyName] = useState('');
  const [devCreating, setDevCreating] = useState(false);
  const [devCreateError, setDevCreateError] = useState('');

  const apiKey = params.get('apiKey');
  const mode = params.get('mode') || 'feed';
  const externalId = params.get('externalId');
  const postId = params.get('postId');
  const isAdmin = params.get('admin') === 'true';

  useEffect(() => {
    if (apiKey) {
      initializeSDK(apiKey);
    }
  }, [apiKey]);

  if (!apiKey) {
    return (
      <div className="landing-page">
        <div className="landing-content glass-card">
          <div className="landing-header">
            <div className="landing-logo-icon"><Icon name="rocket" size={28} /></div>
            <h1>Integrated Social Network</h1>
            <p>Empower your platform with a powerful, embeddable community experience.</p>
          </div>
          
          <div className="api-key-form">
            <label>Get Started with your Company API Key</label>
            <div className="input-with-button">
              <input 
                type="text" 
                placeholder="Enter API Key (e.g. dev-key)" 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    let val = (e.target as HTMLInputElement).value.trim();
                    if (val.includes('apiKey=')) {
                      const urlParams = new URLSearchParams(val.split('?')[1]);
                      val = urlParams.get('apiKey') || val;
                    }
                    if (val) window.location.search = `?apiKey=${val}`;
                  }
                }}
              />
              <button className="landing-submit-btn">Continue</button>
            </div>
            <p className="field-hint">
              Tip: Press Enter to apply. Make sure the API Key exists in your <code>companies</code> table.
            </p>
          </div>

          <div className="api-key-form" style={{ marginTop: 18 }}>
            <label>Create a Company in Local DB (Dev)</label>
            <div className="input-with-button">
              <input
                type="text"
                value={devCompanyName}
                placeholder="Enter company name (e.g. Acme Inc)"
                onChange={(e) => setDevCompanyName(e.target.value)}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter') {
                    const name = (e.target as HTMLInputElement).value.trim();
                    if (!name) return;
                    setDevCreating(true);
                    setDevCreateError('');
                    try {
                      const resp = await devCreateCompany({ companyName: name });
                      window.location.search = `?apiKey=${resp.apiKey}`;
                    } catch (err: any) {
                      const status = err?.response?.status;
                      const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
                      const msg = serverMessage || err?.message || 'Failed to create company';
                      setDevCreateError(status ? `(${status}) ${msg}` : msg);
                    } finally {
                      setDevCreating(false);
                    }
                  }
                }}
              />
              <button
                className="landing-submit-btn"
                disabled={devCreating || !devCompanyName.trim()}
                onClick={async () => {
                  const name = devCompanyName.trim();
                  if (!name) return;
                  setDevCreating(true);
                  setDevCreateError('');
                  try {
                    const resp = await devCreateCompany({ companyName: name });
                    window.location.search = `?apiKey=${resp.apiKey}`;
                  } catch (err: any) {
                    const status = err?.response?.status;
                    const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
                    const msg = serverMessage || err?.message || 'Failed to create company';
                    setDevCreateError(status ? `(${status}) ${msg}` : msg);
                  } finally {
                    setDevCreating(false);
                  }
                }}
              >
                {devCreating ? 'Creating...' : 'Create & Enter'}
              </button>
            </div>
            {devCreateError && (
              <p className="field-hint" style={{ color: '#ef4444' }}>
                {devCreateError}
              </p>
            )}
            <p className="field-hint">
              Works only on localhost. This will create a new company row and redirect with its API Key.
            </p>
          </div>

          <div className="landing-features">
            <div className="feature-item">
              <span className="feature-icon"><Icon name="palette" size={18} /></span>
              <span>Fully Customizable</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><Icon name="shield" size={18} /></span>
              <span>Secure & Moderated</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><Icon name="phone" size={18} /></span>
              <span>Responsive Design</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return <AdminDashboard apiKey={apiKey} />;
  }

  return (
    <div className="App">
      <EmbeddedSocialNetwork 
        apiKey={apiKey}
        mode={mode}
        externalId={externalId || undefined}
        postId={postId || undefined}
        onEvent={(event: string, payload: any) => console.log(event, payload)}
      />
    </div>
  );
}

export default App;
