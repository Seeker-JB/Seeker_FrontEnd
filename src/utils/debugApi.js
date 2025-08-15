// Debug utility to test API endpoints
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

// Test if API is running
export const testApiHealth = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/actuator/health`);
    console.log('✅ API Health Check:', response.status, response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ API Health Check Failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Test authentication endpoints
export const testAuthEndpoints = async () => {
  const results = {};
  
  // List of endpoints to test
  const endpoints = [
    { name: 'Health Check', url: '/actuator/health', method: 'GET', requiresAuth: false },
    { name: 'Profile for User 2', url: '/profile/2', method: 'GET', requiresAuth: false },
    { name: 'Education for User 2', url: '/seeker/education/2', method: 'GET', requiresAuth: false },
    { name: 'Projects for User 2', url: '/projects/user/2', method: 'GET', requiresAuth: false },
    { name: 'Posts (Path)', url: '/post/getAllPostByUser/2', method: 'GET', requiresAuth: true },
    { name: 'Posts (Query)', url: '/post/getAllPostByUser?userId=2', method: 'GET', requiresAuth: true },
    { name: 'Posts (Alt 1)', url: '/posts/user/2', method: 'GET', requiresAuth: true },
    { name: 'Posts (Alt 2)', url: '/post/user/2', method: 'GET', requiresAuth: true },
  ];
  
  for (const endpoint of endpoints) {
    try {
      const config = {
        method: endpoint.method,
        url: `${API_BASE_URL}${endpoint.url}`,
      };
      
      // Add auth header if required
      if (endpoint.requiresAuth) {
        const token = localStorage.getItem('jwtToken');
        if (token) {
          config.headers = { 'Authorization': `Bearer ${token}` };
        } else {
          results[endpoint.name] = { success: false, error: 'No JWT token found' };
          continue;
        }
      }
      
      const response = await axios(config);
      results[endpoint.name] = { 
        success: true, 
        status: response.status,
        dataLength: response.data?.length || 'N/A',
        sample: Array.isArray(response.data) ? response.data[0] : response.data
      };
      console.log(`✅ ${endpoint.name}:`, response.status, response.data);
    } catch (error) {
      results[endpoint.name] = { 
        success: false, 
        status: error.response?.status,
        error: error.response?.data?.message || error.message 
      };
      console.error(`❌ ${endpoint.name}:`, error.response?.status, error.message);
    }
  }
  
  return results;
};

// Log current authentication state
export const debugAuthState = () => {
  const authData = {
    jwtToken: localStorage.getItem('jwtToken') ? 'Present' : 'Missing',
    userEmail: localStorage.getItem('userEmail'),
    userId: localStorage.getItem('userId'),
    role: localStorage.getItem('role'),
    portfolioType: localStorage.getItem('portfolioType'),
    isAuthenticated: localStorage.getItem('isAuthenticated'),
  };
  
  console.log('🔐 Current Auth State:', authData);
  return authData;
};

// Run comprehensive diagnostics
export const runDiagnostics = async () => {
  console.log('🔍 Starting API Diagnostics...');
  
  // Check authentication state
  const authState = debugAuthState();
  
  // Test API health
  const healthCheck = await testApiHealth();
  
  // Test specific endpoints
  const endpointTests = await testAuthEndpoints();
  
  const diagnostics = {
    authState,
    healthCheck,
    endpointTests,
    timestamp: new Date().toISOString()
  };
  
  console.log('📊 Diagnostics Results:', diagnostics);
  return diagnostics;
};
