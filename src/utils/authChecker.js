// JWT Token Checker Utility
export const checkAuthStatus = () => {
  const token = localStorage.getItem('jwtToken');
  const userEmail = localStorage.getItem('userEmail');
  const userId = localStorage.getItem('userId');
  const isAuthenticated = localStorage.getItem('isAuthenticated');

  console.log('🔐 Current Auth Status:', {
    hasToken: !!token,
    tokenLength: token ? token.length : 0,
    tokenPreview: token ? token.substring(0, 20) + '...' : 'None',
    userEmail,
    userId,
    isAuthenticated,
    tokenExpiry: token ? checkTokenExpiry(token) : 'No token'
  });

  return {
    hasToken: !!token,
    token,
    userEmail,
    userId,
    isAuthenticated: isAuthenticated === 'true'
  };
};

const checkTokenExpiry = (token) => {
  try {
    // Decode JWT token (basic check - you might need a proper JWT library)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = new Date(payload.exp * 1000);
    const now = new Date();
    
    console.log('Token expiry:', expiry);
    console.log('Current time:', now);
    console.log('Token expired:', expiry < now);
    
    return {
      expiry: expiry.toISOString(),
      isExpired: expiry < now,
      remainingTime: Math.max(0, expiry - now)
    };
  } catch (error) {
    console.error('Error decoding token:', error);
    return 'Invalid token format';
  }
};

export const clearAuthData = () => {
  localStorage.removeItem('jwtToken');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userId');
  localStorage.removeItem('role');
  localStorage.removeItem('portfolioType');
  localStorage.removeItem('isAuthenticated');
  console.log('🧹 Cleared all auth data');
};

export const requireAuth = () => {
  const authStatus = checkAuthStatus();
  if (!authStatus.hasToken || !authStatus.isAuthenticated) {
    console.warn('⚠️ Authentication required but not found');
    return false;
  }
  return true;
};
