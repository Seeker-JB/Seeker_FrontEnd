import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwtToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Adding JWT token to request:', config.url);
  } else {
    console.log('No JWT token found for request:', config.url);
  }
  return config;
});

// Profile Service
const profileService = {
  // Get user profile by ID - works for both USER and BUSINESS roles
  getProfileById: async (userId) => {
    try {
      console.log('Fetching profile for user:', userId);
      const response = await api.get(`/profile/${userId}`);
      console.log('Profile API response:', response);
      console.log('Profile data:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw handleError(error);
    }
  }
};

// Helper function to handle errors
const handleError = (error) => {
  console.error('API Error Details:', {
    response: error.response,
    request: error.request,
    message: error.message,
    config: error.config
  });
  
  if (error.response) {
    return {
      status: error.response.status,
      message: error.response.data?.message || 'Server error occurred',
      error: error.response.data
    };
  } else if (error.request) {
    return {
      status: 503,
      message: 'Service unavailable. Please try again later.',
      error: error.request
    };
  } else {
    return {
      status: 500,
      message: 'An error occurred while processing your request.',
      error: error.message
    };
  }
};

export default profileService;
