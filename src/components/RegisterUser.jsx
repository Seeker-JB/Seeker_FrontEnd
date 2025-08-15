import React, { useState } from 'react';
import { Container, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faCheckCircle, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';

const RegisterUser = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    description: '',
    role: 'USER',
    city: '',
    state: '',
    country: '',
    gender: '',
    dob: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolio: '1',
    profilePicture: null
  });

  const [profilePreview, setProfilePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const navigate = useNavigate();
  const { registerUser } = useAuth();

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

    if (!formData.name) newErrors.name = 'Full name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.portfolio) newErrors.portfolio = 'Portfolio Type is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.dob) newErrors.dob = 'Date of birth is required';

    // Optional field validations
    if (formData.linkedinUrl && !isValidURL(formData.linkedinUrl)) {
      newErrors.linkedinUrl = 'Please enter a valid LinkedIn URL';
    }
    if (formData.githubUrl && !isValidURL(formData.githubUrl)) {
      newErrors.githubUrl = 'Please enter a valid GitHub URL';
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
      const response = await registerUser(formData);

      if (response.success) {
        setSuccessMessage('Registration successful! You can now log in.');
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
      return <img src={profilePreview} alt="Profile Preview" className="profile-image-preview" />;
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
        <h2>Create User Account</h2>
        <p>Join our platform as an individual user</p>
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
                  Upload Profile Picture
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

          {/* User fields */}
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="email">
                <Form.Label>Email address *</Form.Label>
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
            <Form.Label>Full Name *</Form.Label>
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

          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Description *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              isInvalid={!!errors.description}
              placeholder="Tell us about yourself, your skills, and experience"
            />
            <Form.Control.Feedback type="invalid">
              {errors.description}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="gender">
            <Form.Label>Portfolio-Type *</Form.Label>
            <Form.Select
              name="portfolio"
              value={formData.portfolio}
              onChange={handleChange}
              isInvalid={!!errors.portfolio}
            >
              <option value="">Select Portfolio</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.portfolio}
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

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="gender">
                <Form.Label>Gender *</Form.Label>
                <Form.Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  isInvalid={!!errors.gender}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.gender}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3" controlId="dob">
                <Form.Label>Date of Birth *</Form.Label>
                <Form.Control
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  isInvalid={!!errors.dob}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.dob}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="linkedinUrl">
                <Form.Label>LinkedIn URL</Form.Label>
                <Form.Control
                  type="url"
                  name="linkedinUrl"
                  value={formData.linkedinUrl}
                  onChange={handleChange}
                  isInvalid={!!errors.linkedinUrl}
                  placeholder="https://linkedin.com/in/yourusername"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.linkedinUrl}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3" controlId="githubUrl">
                <Form.Label>GitHub URL</Form.Label>
                <Form.Control
                  type="url"
                  name="githubUrl"
                  value={formData.githubUrl}
                  onChange={handleChange}
                  isInvalid={!!errors.githubUrl}
                  placeholder="https://github.com/yourusername"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.githubUrl}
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
              {loading ? 'Registering...' : 'Register Account'}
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

export default RegisterUser;