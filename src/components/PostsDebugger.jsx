import React, { useState } from 'react';
import { Button, Card, Alert, ListGroup } from 'react-bootstrap';
import axios from 'axios';

const PostsDebugger = ({ userId = 2 }) => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = 'http://localhost:8080';

  const testEndpoints = async () => {
    setLoading(true);
    setResults([]);

    const currentUserId = localStorage.getItem('userId');
    console.log('🔐 Current User ID:', currentUserId);
    
    const urlsToTry = [
      // URLs with current user ID for like status (if logged in)
      ...(currentUserId ? [
        `/post/getAllPostByUser/${userId}?currentUserId=${currentUserId}`,
        `/post/getAllPostByUser/${userId}/${currentUserId}`,
        `/posts/user/${userId}?currentUserId=${currentUserId}`,
        `/post/user/${userId}?viewerId=${currentUserId}`,
        `/api/posts/user/${userId}?currentUserId=${currentUserId}`
      ] : []),
      // Standard URLs without current user ID
      `/post/getAllPostByUser/${userId}`,
      `/post/getAllPostsByUser/${userId}`,
      `/posts/user/${userId}`,
      `/post/user/${userId}`,
      `/api/posts/user/${userId}`,
      `/post/getPostsByUserId/${userId}`,
      `/posts/${userId}`,
      `/post/getAllPostByUserId/${userId}`,
      `/post/getAll`,
      `/posts/getAll`,
      `/api/post/getAllByUser/${userId}`,
      `/api/posts/getAllByUser/${userId}`
    ];

    const testResults = [];

    for (let i = 0; i < urlsToTry.length; i++) {
      const url = urlsToTry[i];
      try {
        console.log(`Testing: ${url}`);
        
        const config = {
          url: `${API_BASE_URL}${url}`,
          method: 'GET',
          timeout: 5000
        };

        // Add auth token if available
        const token = localStorage.getItem('jwtToken');
        if (token) {
          config.headers = { Authorization: `Bearer ${token}` };
        }

        const response = await axios(config);
        
        testResults.push({
          url,
          status: 'SUCCESS ✅',
          code: response.status,
          dataType: typeof response.data,
          dataLength: Array.isArray(response.data) ? response.data.length : 'N/A',
          sample: Array.isArray(response.data) && response.data.length > 0 
            ? JSON.stringify(response.data[0]).substring(0, 100) + '...'
            : JSON.stringify(response.data).substring(0, 100) + '...'
        });
      } catch (error) {
        testResults.push({
          url,
          status: 'FAILED ❌',
          code: error.response?.status || 'Network Error',
          error: error.response?.data?.message || error.message,
          details: error.response?.data
        });
      }
    }

    setResults(testResults);
    setLoading(false);
  };

  return (
    <Card className="mt-3">
      <Card.Header>
        <h5>🔧 Posts Endpoint Debugger - User ID: {userId}</h5>
      </Card.Header>
      <Card.Body>
        <Alert variant="info">
          <strong>Purpose:</strong> This tool tests different URL patterns to find the correct posts endpoint.
        </Alert>
        
        <Button 
          variant="primary" 
          onClick={testEndpoints}
          disabled={loading}
          className="mb-3"
        >
          {loading ? '🔄 Testing Endpoints...' : '🧪 Test All Posts Endpoints'}
        </Button>

        {results.length > 0 && (
          <div>
            <h6>📊 Test Results:</h6>
            <ListGroup>
              {results.map((result, index) => (
                <ListGroup.Item 
                  key={index} 
                  variant={result.status.includes('SUCCESS') ? 'success' : 'danger'}
                >
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <strong>{result.url}</strong>
                      <br />
                      <span className="badge bg-secondary me-2">Status: {result.code}</span>
                      <span>{result.status}</span>
                      
                      {result.status.includes('SUCCESS') && (
                        <div className="mt-1">
                          <small className="text-muted">
                            Type: {result.dataType} | Length: {result.dataLength}
                            <br />
                            Sample: {result.sample}
                          </small>
                        </div>
                      )}
                      
                      {result.error && (
                        <div className="mt-1">
                          <small className="text-danger">Error: {result.error}</small>
                        </div>
                      )}
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </div>
        )}

        <Alert variant="warning" className="mt-3">
          <strong>Next Steps:</strong>
          <ol>
            <li>Look for any endpoint marked with ✅ SUCCESS</li>
            <li>If all fail, check your Spring Boot controller mapping</li>
            <li>Verify the posts table exists in your database</li>
            <li>Check Spring Boot console logs for detailed errors</li>
          </ol>
        </Alert>
      </Card.Body>
    </Card>
  );
};

export default PostsDebugger;
