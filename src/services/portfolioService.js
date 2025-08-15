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
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwtToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Adding JWT token to request:', config.url);
    } else {
      console.log('No JWT token found for request:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    console.log(`API Response [${response.status}]:`, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data
    });
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      console.warn('Unauthorized access - token may be expired');
      // You might want to redirect to login or refresh token
    } else if (error.response?.status >= 500) {
      console.error('Server error occurred - the API may be down or experiencing issues');
    }
    
    return Promise.reject(error);
  }
);

// Education Qualification Service
const educationService = {
  // Create education
  createEducation: async (educationData) => {
    try {
      console.log('Creating education with data:', educationData);
      const response = await api.post('/seeker/education', educationData);
      console.log('Education created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating education:', error);
      throw handleError(error);
    }
  },

  // Get all education for user
  getEducationByUserId: async (userId) => {
    try {
      console.log('Fetching education for user:', userId);
      const response = await api.get(`/seeker/education/${userId}`);
      console.log('Education API response:', response);
      console.log('Education data:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching education:', error);
      throw handleError(error);
    }
  },

  // Update education
  updateEducation: async (educationId, educationData) => {
    try {
      console.log('Updating education:', educationId, 'with data:', educationData);
      const response = await api.put(`/seeker/education/${educationId}`, educationData);
      console.log('Education updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error updating education:', error);
      throw handleError(error);
    }
  },

  // Delete education
  deleteEducation: async (educationId) => {
    try {
      console.log('Deleting education:', educationId);
      const response = await api.delete(`/seeker/education/${educationId}`);
      console.log('Education deleted successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error deleting education:', error);
      throw handleError(error);
    }
  }
};

// Project Service
const projectService = {
  // Create project
  createProject: async (projectData) => {
    try {
      console.log('Creating project with data:', projectData);
      const response = await api.post('/projects/project', projectData);
      console.log('Project created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating project:', error);
      throw handleError(error);
    }
  },

  // Get all projects for user
  getProjectsByUserId: async (userId) => {
    try {
      console.log('Fetching projects for user:', userId);
      const response = await api.get(`/projects/user/${userId}`);
      console.log('Projects API response:', response);
      console.log('Projects data:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw handleError(error);
    }
  },

  // Get project by ID
  getProjectById: async (projectId) => {
    try {
      console.log('Fetching project by ID:', projectId);
      const response = await api.get(`/projects/${projectId}`);
      console.log('Project data:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching project:', error);
      throw handleError(error);
    }
  },

  // Update project
  updateProject: async (projectId, projectData) => {
    try {
      console.log('Updating project:', projectId, 'with data:', projectData);
      const response = await api.put(`/projects/${projectId}`, projectData);
      console.log('Project updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error updating project:', error);
      throw handleError(error);
    }
  },

  // Delete project
  deleteProject: async (projectId) => {
    try {
      console.log('Deleting project:', projectId);
      const response = await api.delete(`/projects/${projectId}`);
      console.log('Project deleted successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error deleting project:', error);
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

export { educationService, projectService };
