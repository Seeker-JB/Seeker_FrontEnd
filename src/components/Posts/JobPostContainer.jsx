import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBriefcase, faPlus } from '@fortawesome/free-solid-svg-icons';

const JobPostContainer = ({ businessId, isOwner, onClose }) => {
  const [message, setMessage] = useState({ type: '', text: '' });

  return (
    <Container className="job-post-container mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Job Postings</h2>
            <div>
              <Button variant="outline-secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>

          {message.text && (
            <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
              {message.text}
            </Alert>
          )}

          <div className="text-center p-5">
            <div className="mb-3">
              <FontAwesomeIcon icon={faBriefcase} size="3x" className="text-muted" />
            </div>
            <h4 className="text-muted">Job Postings Coming Soon</h4>
            <p className="text-muted">
              This feature is currently under development. Job posting functionality will be available in the next update.
            </p>
            {isOwner && (
              <Button variant="primary" disabled>
                <FontAwesomeIcon icon={faPlus} /> Create Job Post (Coming Soon)
              </Button>
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default JobPostContainer;
