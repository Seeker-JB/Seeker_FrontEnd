import React, { useState } from 'react';
import { Container, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faCheckCircle, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';

const RegisterBusiness = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    description: '',
    role: 'BUSINESS',
    city: '',
    state: '',
    country: '',
    website: '',
    profilePicture: null
  });
  
  const [profilePreview, setProfilePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const navigate = useNavigate();
  const { registerBusiness } = useAuth();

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

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        profilePicture: file
      });
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    
    if (!formData.name) newErrors.name = 'Business name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.website) newErrors.website = 'Website is required';
    
    // Website URL validation
    if (formData.website && !isValidURL(formData.website)) {
      newErrors.website = 'Please enter a valid website URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // URL validation helper
  const isValidURL = (url) => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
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
      const response = await registerBusiness(formData);
      
      if (response.success) {
        setSuccessMessage('Business registration successful! You can now log in.');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setMessage({ type: 'danger', text: response.message || 'Registration failed' });
      }
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: error.message || 'An error occurred during registration' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Render profile image preview
  const renderProfileImagePreview = () => {
    if (profilePreview) {
      return <img src={profilePreview} alt="Business Logo Preview" className="profile-image-preview" />;
    }
    
    return (
      <div className="profile-image-placeholder">
        <FontAwesomeIcon icon={faCamera} />
      </div>
    );
  };

  return (
    <Container className="auth-container mt-5 mb-5">
      <div className="auth-header">
        <h2>Create Business Account</h2>
        <p>Join our platform as a business to find talent and grow</p>
      </div>
      
      {successMessage && (
        <Alert variant="success" className="text-center mb-4">
          <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
          {successMessage}
        </Alert>
      )}
      
      {message.text && (
        <Alert variant={message.type} className="text-center mb-4">
          {message.text}
        </Alert>
      )}
      
      <div className="auth-form">
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={12} className="text-center mb-4">
              {renderProfileImagePreview()}
              <Form.Group controlId="profilePicture" className="mb-3">
                <Form.Label className="btn btn-outline-success">
                  <FontAwesomeIcon icon={faCamera} className="me-2" />
                  Upload Business Logo
                  <Form.Control 
                    type="file" 
                    hidden
                    accept="image/*" 
                    onChange={handleImageChange}
                  />
                </Form.Label>
              </Form.Group>
            </Col>
          </Row>
          
          {/* Business fields */}
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="email">
                <Form.Label>Business Email *</Form.Label>
                <Form.Control 
                  type="email" 
                  name="email" 
                  value={formData.email}
                  onChange={handleChange}
                  isInvalid={!!errors.email}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3" controlId="password">
                <Form.Label>Password *</Form.Label>
                <Form.Control 
                  type="password" 
                  name="password" 
                  value={formData.password}
                  onChange={handleChange}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3" controlId="name">
            <Form.Label>Business Name *</Form.Label>
            <Form.Control 
              type="text" 
              name="name" 
              value={formData.name}
              onChange={handleChange}
              isInvalid={!!errors.name}
            />
            <Form.Control.Feedback type="invalid">
              {errors.name}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Form.Group className="mb-3" controlId="website">
            <Form.Label>Website URL *</Form.Label>
            <Form.Control 
              type="url" 
              name="website" 
              value={formData.website}
              onChange={handleChange}
              isInvalid={!!errors.website}
              placeholder="https://yourbusiness.com"
            />
            <Form.Control.Feedback type="invalid">
              {errors.website}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Business Description *</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              name="description" 
              value={formData.description}
              onChange={handleChange}
              isInvalid={!!errors.description}
              placeholder="Describe your business, services, and what makes you unique"
            />
            <Form.Control.Feedback type="invalid">
              {errors.description}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Row>
            <Col md={4}>
              <Form.Group className="mb-3" controlId="city">
                <Form.Label>City *</Form.Label>
                <Form.Control 
                  type="text" 
                  name="city" 
                  value={formData.city}
                  onChange={handleChange}
                  isInvalid={!!errors.city}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.city}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <Form.Group className="mb-3" controlId="state">
                <Form.Label>State *</Form.Label>
                <Form.Control 
                  type="text" 
                  name="state" 
                  value={formData.state}
                  onChange={handleChange}
                  isInvalid={!!errors.state}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.state}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <Form.Group className="mb-3" controlId="country">
                <Form.Label>Country *</Form.Label>
                <Form.Control 
                  type="text" 
                  name="country" 
                  value={formData.country}
                  onChange={handleChange}
                  isInvalid={!!errors.country}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.country}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
          
          <div className="d-flex mt-4">
            <Button 
              variant="outline-secondary" 
              className="me-2"
              as={Link} 
              to="/register"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
              Back
            </Button>
            <Button 
              type="submit" 
              variant="success" 
              className="flex-grow-1"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register Business'}
            </Button>
          </div>
          
          <div className="auth-form-footer">
            <p>Already have an account? <Link to="/login">Log In</Link></p>
          </div>
        </Form>
      </div>
    </Container>
  );
};

export default RegisterBusiness;