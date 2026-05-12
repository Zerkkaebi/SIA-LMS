import React, { createContext, useContext } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';

const GoogleAuthContext = createContext();

export const useGoogleAuth = () => {
  const context = useContext(GoogleAuthContext);
  if (!context) {
    throw new Error('useGoogleAuth must be used within GoogleAuthProvider');
  }
  return context;
};

/**
 * Google OAuth Provider Component
 * Wraps app with Google OAuth functionality
 */
export const GoogleAuthProvider = ({ children }) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const gatewayUrl = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:1001';

  if (!clientId) {
    console.warn('⚠️ Google OAuth client ID not configured');
    return children;
  }

  /**
   * Handle Google Sign-In
   * Initiates Google OAuth flow securely
   */
  const handleGoogleSignIn = () => {
    try {
      // Use gateway URL for OAuth redirect
      // The gateway handles redirects properly with CORS
      const googleAuthUrl = `${gatewayUrl}/api/auth/google`;
      
      console.log(`🔐 Initiating Google OAuth with URL: ${googleAuthUrl}`);
      
      // Store the current location to return after auth if needed
      sessionStorage.setItem('preAuthLocation', window.location.href);
      
      // Redirect to Google OAuth in the top-level window
      window.location.assign(googleAuthUrl);
    } catch (error) {
      console.error('❌ Error initiating Google Sign-In:', error);
      alert('Failed to initiate Google Sign-In. Please try again.');
    }
  };

  const value = {
    handleGoogleSignIn,
    clientId
  };

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleAuthContext.Provider value={value}>
        {children}
      </GoogleAuthContext.Provider>
    </GoogleOAuthProvider>
  );
};

export default GoogleAuthProvider;
