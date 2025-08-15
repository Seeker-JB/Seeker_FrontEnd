import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faVideo, faTimes } from '@fortawesome/free-solid-svg-icons';
import { configuredPostService } from '../../../services/serviceConfig';

const PostModal = ({ show, onHide, editingPost, onPostSuccess, onPostUpdate }) => {
  const [formData, setFormData] = useState({
    content: '',
    mediaImg: null
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (editingPost) {
      setFormData({
        content: editingPost.content || '',
        mediaImg: null
      });
      setPreviewUrl(editingPost.mediaUrl || '');
    } else {
      setFormData({
        content: '',
        mediaImg: null
      });
      setPreviewUrl('');
    }
  }, [editingPost]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'mediaImg' && files && files[0]) {
      const file = files[0];
      setFormData(prev => ({ ...prev, mediaImg: file }));
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (editingPost) {
        // Update existing post
        await configuredPostService.updatePost(editingPost.id, formData);
        setMessage({ type: 'success', text: 'Post updated successfully!' });
        if (onPostUpdate) onPostUpdate();
      } else {
        // Create new post
        await configuredPostService.createPost(formData);
        setMessage({ type: 'success', text: 'Post created successfully!' });
        if (onPostSuccess) onPostSuccess();
      }
      
      // Reset form and close modal after success
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: error.message || 'Failed to save post. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ content: '', mediaImg: null });
    setPreviewUrl('');
    setMessage({ type: '', text: '' });
    onHide();
  };

  const removeMedia = () => {
    setFormData(prev => ({ ...prev, mediaImg: null }));
    setPreviewUrl('');
  };

  const isFormValid = () => {
    return formData.content.trim().length > 0;
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {editingPost ? 'Edit Post' : 'Create New Post'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {message.text && (
            <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
              {message.text}
            </Alert>
          )}

          <Form.Group className="mb-3">
            <Form.Label>What's on your mind?</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              placeholder="Share your thoughts, updates, or insights..."
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <FontAwesomeIcon icon={faImage} className="me-2" />
              Media (Optional)
            </Form.Label>
            <Form.Control
              type="file"
              name="mediaImg"
              accept="image/*,video/*"
              onChange={handleInputChange}
              className="mb-2"
            />
            <small className="text-muted">
              Supported formats: Images (JPG, PNG, GIF) and Videos (MP4, MOV)
            </small>
          </Form.Group>

          {/* Media Preview */}
          {previewUrl && (
            <div className="media-preview mb-3">
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  {previewUrl.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                    <img 
                      src={previewUrl} 
                      alt="Media preview" 
                      className="img-fluid rounded"
                      style={{ maxHeight: '200px' }}
                    />
                  ) : (
                    <video 
                      src={previewUrl} 
                      controls 
                      className="img-fluid rounded"
                      style={{ maxHeight: '200px' }}
                    />
                  )}
                </div>
                <Button 
                  variant="outline-danger" 
                  size="sm" 
                  onClick={removeMedia}
                  className="ms-2"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </Button>
              </div>
            </div>
          )}

          {/* Character count */}
          <div className="text-end">
            <small className={`${formData.content.length > 500 ? 'text-danger' : 'text-muted'}`}>
              {formData.content.length}/500 characters
            </small>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            type="submit" 
            disabled={loading || !isFormValid()}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {editingPost ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              editingPost ? 'Update Post' : 'Create Post'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PostModal;
