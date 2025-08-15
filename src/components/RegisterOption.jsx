import React from 'react';
import { Container, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faBuilding } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import '../styles/Auth.css';

const RegisterOption = () => {
  return (
    <Container className="auth-container mt-5 mb-5">
      <div className="auth-header">
        <h2>Create Your Account</h2>
        <p>Join our platform to connect with opportunities</p>
      </div>
      
      <div className="auth-options">
        <Link to="/register/user" className="text-decoration-none">
          <Card className="auth-option-btn">
            <div className="icon">
              <FontAwesomeIcon icon={faUser} />
            </div>
            <h4>Individual User</h4>
            <p>Find jobs, showcase skills, and connect with others</p>
          </Card>
        </Link>
        
        <Link to="/register/business" className="text-decoration-none">
          <Card className="auth-option-btn">
            <div className="icon">
              <FontAwesomeIcon icon={faBuilding} />
            </div>
            <h4>Business Account</h4>
            <p>Post jobs, find talent, and grow your business</p>
          </Card>
        </Link>
      </div>
      
      <div className="auth-form-footer">
        <p>Already have an account? <Link to="/login">Log In</Link></p>
      </div>
    </Container>
  );
};

export default RegisterOption;