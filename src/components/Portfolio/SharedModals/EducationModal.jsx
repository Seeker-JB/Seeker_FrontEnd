import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";

const EducationModal = ({ 
  show, 
  onHide, 
  onSubmit, 
  education = null, 
  loading = false 
}) => {
  const [formData, setFormData] = useState({
    degree: '',
    stream: '',
    university: '',
    grade: '',
    passingYear: ''
  });

  // Reset form when modal opens/closes or education changes
  useEffect(() => {
    if (education) {
      setFormData({
        degree: education.degree || '',
        stream: education.stream || '',
        university: education.university || '',
        grade: education.grade || '',
        passingYear: education.passingYear || ''
      });
    } else {
      setFormData({
        degree: '',
        stream: '',
        university: '',
        grade: '',
        passingYear: ''
      });
    }
  }, [education, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEditing = !!education;

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{isEditing ? 'Edit Education' : 'Add Education'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Degree</Form.Label>
                <Form.Control
                  type="text"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Stream</Form.Label>
                <Form.Control
                  type="text"
                  name="stream"
                  value={formData.stream}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3">
            <Form.Label>University/Institution</Form.Label>
            <Form.Control
              type="text"
              name="university"
              value={formData.university}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Grade</Form.Label>
                <Form.Control
                  type="text"
                  name="grade"
                  value={formData.grade}
                  onChange={handleChange}
                  placeholder="e.g., 3.8 GPA, First Class"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Passing Year</Form.Label>
                <Form.Control
                  type="number"
                  name="passingYear"
                  value={formData.passingYear}
                  onChange={handleChange}
                  min="1900"
                  max="2100"
                  required
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update' : 'Add')}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EducationModal;
