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
      const googleAuthUrl = `${gatewayUrl}/api/auth/google`;
      const inFrame = window.self !== window.top;

      console.log(`🔐 Initiating Google OAuth with URL: ${googleAuthUrl}`);
      console.log(`🌐 In frame: ${inFrame}`);
      console.log(`📍 Current location: ${window.location.href}`);

      sessionStorage.setItem('preAuthLocation', window.location.href);

      if (inFrame) {
        try {
          window.top.location.href = googleAuthUrl;
          return;
        } catch (frameError) {
          console.warn('⚠️ Cannot navigate top window from inside frame:', frameError);
        }

        const newWindow = window.open(googleAuthUrl, '_blank');
        if (newWindow) {
          newWindow.focus();
          return;
        }

        alert('Please allow popups for Google sign-in or open the app in a regular browser tab.');
      }

      window.location.href = googleAuthUrl;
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
