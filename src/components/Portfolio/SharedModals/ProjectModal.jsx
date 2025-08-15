import React, { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";

const ProjectModal = ({ 
  show, 
  onHide, 
  onSubmit, 
  project = null, 
  loading = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    projectUrl: ''
  });

  // Reset form when modal opens/closes or project changes
  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        techStack: project.techStack || '',
        projectUrl: project.projectUrl || ''
      });
    } else {
      setFormData({
        title: '',
        description: '',
        techStack: '',
        projectUrl: ''
      });
    }
  }, [project, show]);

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

  const isEditing = !!project;

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{isEditing ? 'Edit Project' : 'Add Project'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Project Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Technology Stack</Form.Label>
            <Form.Control
              type="text"
              name="techStack"
              value={formData.techStack}
              onChange={handleChange}
              placeholder="e.g., React, Node.js, MongoDB"
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Project URL (Optional)</Form.Label>
            <Form.Control
              type="url"
              name="projectUrl"
              value={formData.projectUrl}
              onChange={handleChange}
              placeholder="https://github.com/username/project"
            />
          </Form.Group>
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

export default ProjectModal;
