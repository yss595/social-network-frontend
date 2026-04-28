import React, { createContext, useContext } from 'react';
import { getMediaUrl } from '../services/api';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ theme, children }) => {
  const styles = {
    '--primary-color': theme?.primaryColor || '#007bff',
    '--secondary-color': theme?.secondaryColor || '#6c757d',
    '--logo-url': theme?.logoUrl ? `url(${getMediaUrl(theme.logoUrl)})` : 'none',
  };

  return (
    <ThemeContext.Provider value={theme}>
      <div style={styles} className="theme-wrapper">
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
