import React, { useState, useEffect } from 'react';
import { Card, Button, Image, Badge, Alert, Modal, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faThumbsUp, 
  faComment, 
  faShare, 
  faEdit, 
  faTrash, 
  faHeart,
  faHeartBroken
} from '@fortawesome/free-solid-svg-icons';
import { configuredPostService } from '../../../services/serviceConfig';

const PostDisplay = ({ posts, isOwner, onPostUpdate, onPostDelete }) => {
  const [localPosts, setLocalPosts] = useState(posts || []);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    console.log('PostDisplay received posts:', posts);
    setLocalPosts(posts || []);
  }, [posts]);

  const handleLike = async (postId) => {
    try {
      // Optimistic update for better UX
      setLocalPosts(prev => prev.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              likeCount: post.likedByCurrentUser ? post.likeCount - 1 : post.likeCount + 1,
              likedByCurrentUser: !post.likedByCurrentUser 
            }
          : post
      ));

      // Call API to toggle like
      await configuredPostService.toggleLike(postId);
    } catch (error) {
      // Revert optimistic update on error
      setLocalPosts(prev => prev.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              likeCount: post.likedByCurrentUser ? post.likeCount + 1 : post.likeCount - 1,
              likedByCurrentUser: !post.likedByCurrentUser 
            }
          : post
      ));
      
      setMessage({ 
        type: 'danger', 
        text: 'Failed to update like. Please try again.' 
      });
    }
  };

  const handleDelete = async () => {
    if (!postToDelete) return;
    
    setLoading(true);
    try {
      await configuredPostService.deletePost(postToDelete.id);
      setLocalPosts(prev => prev.filter(post => post.id !== postToDelete.id));
      if (onPostDelete) onPostDelete(postToDelete.id);
      setMessage({ type: 'success', text: 'Post deleted successfully!' });
      setShowDeleteModal(false);
      setPostToDelete(null);
    } catch (error) {
      setMessage({ 
        type: 'danger', 
        text: error.message || 'Failed to delete post. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (post) => {
    setPostToDelete(post);
    setShowDeleteModal(true);
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Just now';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return date.toLocaleDateString();
  };

  const renderMedia = (post) => {
    if (!post.mediaUrl) return null;
    
    const isImage = post.mediaUrl.match(/\.(jpg|jpeg|png|gif)$/i);
    const isVideo = post.mediaUrl.match(/\.(mp4|mov|avi|wmv)$/i);
    
    if (isImage) {
      return (
        <div className="post-media mb-3">
          <img 
            src={post.mediaUrl} 
            alt="Post media" 
            className="img-fluid rounded"
            style={{ maxHeight: '400px', width: '100%', objectFit: 'cover' }}
          />
        </div>
      );
    }
    
    if (isVideo) {
      return (
        <div className="post-media mb-3">
          <video 
            src={post.mediaUrl} 
            controls 
            className="img-fluid rounded"
            style={{ maxHeight: '400px', width: '100%' }}
          />
        </div>
      );
    }
    
    return null;
  };

  if (localPosts.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="mb-3">
          <FontAwesomeIcon icon={faComment} size="3x" className="text-muted" />
        </div>
        <h4 className="text-muted">No posts yet</h4>
        <p className="text-muted">
          {isOwner ? 'Start sharing your thoughts and updates!' : 'This user hasn\'t posted anything yet.'}
        </p>
      </div>
    );
  }

  return (
    <>
      {message.text && (
        <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {localPosts.map(post => (
        <Card key={post.id} className="mb-4 post-card">
          <Card.Body>
            {/* Post Header */}
            <div className="d-flex mb-3 align-items-center">
              <Image 
                src="https://randomuser.me/api/portraits/lego/5.jpg" 
                roundedCircle 
                className="me-3 user-avatar" 
                width={48}
                height={48}
              />
              <div className="flex-grow-1">
                <Card.Title className="mb-0">Post #{post.id}</Card.Title>
                <Card.Subtitle className="text-muted">
                  {formatTimestamp(post.createdAt || new Date())}
                </Card.Subtitle>
              </div>
              {isOwner && (
                <div className="d-flex">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => onPostUpdate && onPostUpdate(post)}
                  >
                    <FontAwesomeIcon icon={faEdit} />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => confirmDelete(post)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </div>
              )}
            </div>
            
            {/* Post Content */}
            <Card.Text className="mb-3">{post.content}</Card.Text>
            
            {/* Media */}
            {renderMedia(post)}
            
            {/* Post Stats */}
            <div className="post-stats mb-3">
              <small className="text-muted">
                <FontAwesomeIcon icon={faThumbsUp} /> {post.likeCount || 0} likes
                {post.likedByCurrentUser && (
                  <Badge bg="success" className="ms-2">✓ Liked</Badge>
                )}
              </small>
            </div>
            
            <hr />
            
            {/* Post Actions */}
            <div className="post-actions d-flex gap-2">
              <Button 
                variant={post.likedByCurrentUser ? "success" : "outline-primary"}
                size="sm" 
                onClick={() => handleLike(post.id)}
                className="flex-fill"
              >
                <FontAwesomeIcon 
                  icon={post.likedByCurrentUser ? faHeart : faThumbsUp} 
                  className="me-2" 
                />
                {post.likedByCurrentUser ? 'Liked' : 'Like'}
              </Button>
              
              <Button variant="outline-secondary" size="sm" className="flex-fill">
                <FontAwesomeIcon icon={faComment} className="me-2" />
                Comment
              </Button>
              
              <Button variant="outline-secondary" size="sm" className="flex-fill">
                <FontAwesomeIcon icon={faShare} className="me-2" />
                Share
              </Button>
            </div>
          </Card.Body>
        </Card>
      ))}

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this post? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Post'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PostDisplay;
