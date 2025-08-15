import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/auth'; // Replace with your actual API base URL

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
  }
  return config;
});

// Service functions
const authService = {
  // Login function
  login: async (credentials) => {
    try {
      const response = await api.post('/login', credentials);
      
      if (response.data && response.data.jwtToken) {
        // Store token and user data
        localStorage.setItem('jwtToken', response.data.jwtToken);
        localStorage.setItem('userEmail', response.data.email);
        localStorage.setItem('role', response.data.role);
        localStorage.setItem('userId', response.data.id);
        localStorage.setItem('portfolioType', response.data.portfolioType);
        localStorage.setItem('isAuthenticated', 'true');
      }
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Register business profile
  registerBusiness: async (businessData) => {
    try {
      // Create FormData for multipart/form-data (file upload)
      const formData = new FormData();
      
      // Append all business data fields to FormData
      Object.keys(businessData).forEach(key => {
        if (key === 'profilePicture' && businessData[key]) {
          formData.append(key, businessData[key]);
        } else if (businessData[key] !== null && businessData[key] !== undefined) {
          formData.append(key, businessData[key]);
        }
      });
      
      // Set multipart header for FormData
      const response = await axios.post(`${API_BASE_URL}/business-profile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Register user profile
  registerUser: async (userData) => {
    try {
      // Create FormData for multipart/form-data (file upload)
      const formData = new FormData();
      
      // Append all user data fields to FormData
      Object.keys(userData).forEach(key => {
        if (key === 'profilePicture' && userData[key]) {
          formData.append(key, userData[key]);
        } else if (key === 'dob' && userData[key]) {
          // Format date for API
          formData.append(key, userData[key]);
        } else if (userData[key] !== null && userData[key] !== undefined) {
          formData.append(key, userData[key]);
        }
      });
      
      const response = await axios.post(`${API_BASE_URL}/user-profile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Update user profile
  updateUserProfile: async (userData) => {
    try {
      // Create FormData for multipart/form-data (file upload)
      const formData = new FormData();
      
      // Append all user data fields to FormData
      Object.keys(userData).forEach(key => {
        if (key === 'profilePicture' && userData[key]) {
          formData.append(key, userData[key]);
        } else if (key === 'dob' && userData[key]) {
          // Format date for API
          formData.append(key, userData[key]);
        } else if (userData[key] !== null && userData[key] !== undefined) {
          formData.append(key, userData[key]);
        }
      });
      const token = localStorage.getItem('jwtToken');
      
      const response = await axios.put(`${API_BASE_URL}/user-profile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      console.log(response.data);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Update business profile
  updateBusinessProfile: async (businessData) => {
    try {
      // Create FormData for multipart/form-data (file upload)
      const formData = new FormData();
      
      // Append all business data fields to FormData
      Object.keys(businessData).forEach(key => {
        if (key === 'profilePicture' && businessData[key]) {
          formData.append(key, businessData[key]);
        } else if (businessData[key] !== null && businessData[key] !== undefined) {
          formData.append(key, businessData[key]);
        }
      });
      const token = localStorage.getItem('jwtToken');
      
      const response = await axios.put(`${API_BASE_URL}/business-profile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Delete profile
  deleteProfile: async () => {
    try {
      const response = await api.delete('/delete-profile');
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return localStorage.getItem('isAuthenticated') === 'true';
  },

  // Get current user info
  getCurrentUser: () => {
    return {
      email: localStorage.getItem('userEmail') || '',
      id: localStorage.getItem('userId') || '',
      role: localStorage.getItem('role') || '',
      portfolioType: localStorage.getItem('portfolioType') || '',
    };
  },

  // Get user profile by ID
  getUserProfile: async (userId) => {
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await axios.get(`${API_BASE_URL}/user-profile/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get business profile by ID
  getBusinessProfile: async (businessId) => {
    try {
      const token = localStorage.getItem('jwtToken');
      const response = await axios.get(`${API_BASE_URL}/business-profile/${businessId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Logout function
  logout: () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('portfolioType');
    localStorage.removeItem('isAuthenticated');
  }
};

// Helper function to handle errors
const handleError = (error) => {
  if (error.response) {
    // Server responded with a status code outside of 2xx range
    return {
      status: error.response.status,
      message: error.response.data?.message || 'Server error occurred',
      error: error.response.data
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      status: 503,
      message: 'Service unavailable. Please try again later.',
      error: error.request
    };
  } else {
    // Error setting up the request
    return {
      status: 500,
      message: 'An error occurred while processing your request.',
      error: error.message
    };
  }
};

export default authService;