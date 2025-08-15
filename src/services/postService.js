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
    } else if (error.response?.status >= 500) {
      console.error('Server error occurred - the API may be down or experiencing issues');
    }
    
    return Promise.reject(error);
  }
);

// Post Service
const postService = {
  // Create post
  createPost: async (postData) => {
    try {
      console.log('Creating post with data:', postData);
      const formData = new FormData();
      formData.append('content', postData.content);
      if (postData.mediaImg) {
        formData.append('mediaImg', postData.mediaImg);
      }

      const response = await api.post('/post/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      console.log('Create post response:', response);
      console.log('Create post response data:', response.data);
      console.log('Create post response status:', response.status);
      return response.data;
    } catch (error) {
      console.error('Error creating post:', error);
      console.error('Error response:', error.response);
      console.error('Error request:', error.request);
      throw handleError(error);
    }
  },

  // Get post by ID
  getPost: async (postId) => {
    try {
      const response = await api.get(`/post/getPost/${postId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get all posts by user ID (JWT-based backend will handle like status)
  getAllPostsByUserId: async (userId) => {
    console.log('🔍 Starting posts fetch for user:', userId);
    
    const token = localStorage.getItem('jwtToken');
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const currentUserId = localStorage.getItem('userId');
    
    console.log('🔐 Auth Status:', {
      hasToken: !!token,
      isAuthenticated,
      currentUserId,
      tokenLength: token ? token.length : 0
    });
    
    try {
      // Try the main endpoint first with authentication (if available)
      console.log('🌐 Attempting main endpoint with JWT authentication');
      const response = await api.get(`/post/getAllPostByUser/${userId}`);
      
      console.log('✅ SUCCESS with posts endpoint');
      console.log('📊 Response status:', response.status);
      console.log('📋 Response data:', response.data);
      
      const data = response.data || [];
      console.log(`✅ Posts fetch completed. Found ${Array.isArray(data) ? data.length : 'N/A'} posts`);
      
      // Log if posts have like status info
      if (Array.isArray(data) && data.length > 0) {
        const samplePost = data[0];
        console.log('📝 Sample post structure:', {
          hasLikeStatus: 'isLiked' in samplePost || 'liked' in samplePost,
          keys: Object.keys(samplePost)
        });
      }
      
      return data;
      
    } catch (error) {
      const status = error.response?.status || 'Network Error';
      const message = error.response?.data?.message || error.message;
      
      console.error('🔥 Posts fetch error:', {
        status,
        message,
        url: `/post/getAllPostByUser/${userId}`,
        hasToken: !!token,
        error: error.response?.data
      });
      
      // If no authentication and got 401/403, try without token
      if ((status === 401 || status === 403) && !token) {
        console.log('⚠️ Trying public access without authentication...');
        try {
          const publicResponse = await axios.get(`${API_BASE_URL}/post/getAllPostByUser/${userId}`);
          console.log('✅ Public access succeeded:', publicResponse.data);
          return publicResponse.data || [];
        } catch (publicError) {
          console.log('❌ Public access also failed:', publicError.message);
        }
      }
      
      // Return empty array instead of throwing error to prevent app crash
      console.warn('⚠️ Posts API failed, returning empty array');
      return [];
    }
  },

  // Update post
  updatePost: async (postId, postData) => {
    try {
      const formData = new FormData();
      formData.append('content', postData.content);
      if (postData.mediaImg) {
        formData.append('mediaImg', postData.mediaImg);
      }

      const response = await api.put(`/post/update/${postId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Delete post
  deletePost: async (postId) => {
    try {
      // Fixed path to match backend controller: @DeleteMapping("post/{postId}")
      const response = await api.delete(`/post/post/${postId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Like/Unlike post using your actual endpoint
  toggleLike: async (postId) => {
    try {
      const response = await api.post(`/like/like-dislike/${postId}`);
      return response.data;
    } catch (error) {
      throw handleError(error);
    }
  }
};

// Helper function to handle errors
const handleError = (error) => {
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

export default postService;
