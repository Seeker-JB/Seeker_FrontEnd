import React, { useState } from 'react';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignInAlt, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.password) newErrors.password = 'Password is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const response = await login(formData);
      
      if (response.success) {
        navigate('/'); // Redirect to home page after successful login
      } else {
        setMessage({ type: 'danger', text: 'Invalid email or password' });
      }
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: error.message || 'An error occurred during login' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="auth-container mt-5 mb-5">
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Log in to your account to continue</p>
          </div>
          
          {message.text && (
            <Alert variant={message.type} className="d-flex align-items-center">
              <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
              {message.text}
            </Alert>
          )}
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Email address</Form.Label>
              <Form.Control 
                type="email" 
                name="email" 
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                isInvalid={!!errors.email}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Password</Form.Label>
              <Form.Control 
                type="password" 
                name="password" 
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                isInvalid={!!errors.password}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3 d-flex justify-content-end">
              <a href="#forgot-password" className="text-decoration-none text-success">
                Forgot password?
              </a>
            </Form.Group>
            
            <Button 
              type="submit" 
              variant="success" 
              className="w-100 py-2"
              disabled={loading}
            >
              {loading ? 'Logging in...' : (
                <>
                  <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
                  Log In
                </>
              )}
            </Button>
            
            <div className="auth-divider">
              <span>OR</span>
            </div>
            
            <div className="text-center">
              <p>
                Don't have an account?{' '}
                <a href="/register" className="text-decoration-none text-success">
                  Register Now
                </a>
              </p>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;