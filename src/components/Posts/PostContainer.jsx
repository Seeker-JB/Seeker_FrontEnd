import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Image, Form, Badge, Modal, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faThumbsUp, faComment, faShare, faBookmark, faEdit, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import postService from '../../services/postService';

const PostContainer = ({ userId, isOwner, onClose }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState({
    content: '',
    mediaImg: null
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (userId) {
      fetchPosts();
    }
  }, [userId]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('jwtToken');
      const response = await axios.get(`http://localhost:8080/post/getAllPostByUser/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setPosts(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch posts. Please try again later.');
      setLoading(false);
      console.error('Error fetching posts:', err);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('jwtToken');
      const formDataToSend = new FormData();
      formDataToSend.append('content', formData.content);
      if (formData.mediaImg) {
        formDataToSend.append('mediaImg', formData.mediaImg);
      }

      await axios.post('http://localhost:8080/post/create', formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage({ type: 'success', text: 'Post created successfully!' });
      setShowCreateModal(false);
      setFormData({ content: '', mediaImg: null });
      fetchPosts(); // Refresh posts
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to create post' });
    }
  };

  const handleEditPost = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('jwtToken');
      const formDataToSend = new FormData();
      formDataToSend.append('content', formData.content);
      if (formData.mediaImg) {
        formDataToSend.append('mediaImg', formData.mediaImg);
      }

      await axios.put(`http://localhost:8080/post/update/${editingPost.id}`, formDataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage({ type: 'success', text: 'Post updated successfully!' });
      setShowEditModal(false);
      setEditingPost(null);
      setFormData({ content: '', mediaImg: null });
      fetchPosts(); // Refresh posts
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to update post' });
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const token = localStorage.getItem('jwtToken');
        await axios.delete(`http://localhost:8080/post/post/${postId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        setMessage({ type: 'success', text: 'Post deleted successfully!' });
        fetchPosts(); // Refresh posts
      } catch (err) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to delete post' });
      }
    }
  };

  const handleLike = async (postId) => {
    try {
      await postService.toggleLike(postId);
      
      // Refresh posts to get updated like status
      fetchPosts();
      setMessage({ type: 'success', text: 'Like status updated!' });
    } catch (err) {
      console.error('Error toggling like:', err);
      setMessage({ type: 'danger', text: err.message || 'Failed to update like status' });
    }
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setFormData({ content: post.content, mediaImg: null });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({ content: '', mediaImg: null });
    setEditingPost(null);
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, mediaImg: e.target.files[0] });
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center p-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading posts...</p>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <div className="text-center p-5">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="post-container mt-4">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Posts</h2>
            <div>
              {isOwner && (
                <Button 
                  variant="primary" 
                  onClick={() => setShowCreateModal(true)}
                  className="me-2"
                >
                  <FontAwesomeIcon icon={faPlus} /> Create Post
                </Button>
              )}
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

          {posts.length === 0 ? (
            <div className="text-center p-5">
              <p className="text-muted">No posts yet.</p>
              {isOwner && (
                <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                  <FontAwesomeIcon icon={faPlus} /> Create Your First Post
                </Button>
              )}
            </div>
          ) : (
            posts.map(post => (
              <Card key={post.id} className="mb-4 post-card">
                <Card.Body>
                  <div className="d-flex mb-3 align-items-center">
                    <Image 
                      src="https://randomuser.me/api/portraits/lego/5.jpg" 
                      roundedCircle 
                      className="me-3 user-avatar" 
                    />
                    <div className="flex-grow-1">
                      <Card.Title className="mb-0">Post #{post.id}</Card.Title>
                      <Card.Subtitle className="text-muted">
                        {new Date().toLocaleDateString()}
                      </Card.Subtitle>
                    </div>
                    {isOwner && (
                      <div>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          onClick={() => openEditModal(post)}
                          className="me-2"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm" 
                          onClick={() => handleDeletePost(post.id)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <Card.Text>{post.content}</Card.Text>
                  
                  {post.mediaUrl && (
                    <div className="post-image-container">
                      <img 
                        src={post.mediaUrl} 
                        alt="Post content" 
                        className="post-image" 
                        style={{ maxWidth: '100%', height: 'auto' }}
                      />
                    </div>
                  )}
                  
                  <div className="post-stats">
                    <small>
                      <FontAwesomeIcon icon={faThumbsUp} /> {post.likeCount || 0} likes
                    </small>
                    <small className="text-muted ms-3">
                      {post.likedByCurrentUser ? '✓ Liked' : ''}
                    </small>
                  </div>
                  
                  <hr />
                  
                  <div className="post-actions">
                    <Button 
                      variant={post.likedByCurrentUser ? "primary" : "outline-primary"} 
                      size="sm" 
                      onClick={() => handleLike(post.id)}
                      className="action-button"
                    >
                      <FontAwesomeIcon icon={faThumbsUp} /> {post.likedByCurrentUser ? 'Liked' : 'Like'}
                    </Button>
                    <Button variant="outline-secondary" size="sm" className="action-button">
                      <FontAwesomeIcon icon={faComment} /> Comment
                    </Button>
                    <Button variant="outline-secondary" size="sm" className="action-button">
                      <FontAwesomeIcon icon={faShare} /> Share
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ))
          )}
        </Col>
      </Row>

      {/* Create Post Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} onExited={resetForm}>
        <Modal.Header closeButton>
          <Modal.Title>Create New Post</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreatePost}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="What's on your mind?"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Media (Optional)</Form.Label>
              <Form.Control
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Post
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Edit Post Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} onExited={resetForm}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Post</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditPost}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="What's on your mind?"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Media (Optional)</Form.Label>
              <Form.Control
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
              />
              {editingPost?.mediaUrl && (
                <div className="mt-2">
                  <small className="text-muted">Current media: {editingPost.mediaUrl}</small>
                </div>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Post
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default PostContainer;
