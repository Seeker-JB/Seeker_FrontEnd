import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Image, Form, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faThumbsUp, faComment, faShare, faBookmark } from '@fortawesome/free-solid-svg-icons';
import '../styles/LandingPage.css';

const LandingPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Simulating API fetch - replace with your actual API endpoint
    const fetchPosts = async () => {
      try {
        setLoading(true);
        
        // This is a placeholder for the actual API call
        // In a real application, replace with fetch or axios call to your API
        // Example: const response = await fetch('https://api.example.com/posts');
        
        // Simulated response delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data for demonstration
        const mockPosts = [
          {
            id: 1,
            user: {
              id: 101,
              name: 'John Doe',
              profilePicture: 'https://randomuser.me/api/portraits/men/41.jpg',
              title: 'Software Engineer at TechCorp'
            },
            content: 'Just finished an amazing project using React and Bootstrap! Check out these new components I built for responsive design.',
            image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
            timestamp: '2 hours ago',
            likes: 24,
            comments: 5,
            isBusinessPost: false
          },
          {
            id: 2,
            user: {
              id: 102,
              name: 'TechCorp Official',
              profilePicture: 'https://randomuser.me/api/portraits/lego/1.jpg',
              title: 'Technology Company'
            },
            content: 'We are excited to announce our new product lineup for 2025! Our latest innovations include AI-powered tools for developers and designers.',
            timestamp: '1 day ago',
            likes: 156,
            comments: 32,
            isBusinessPost: true
          },
          {
            id: 3,
            user: {
              id: 103,
              name: 'Sarah Johnson',
              profilePicture: 'https://randomuser.me/api/portraits/women/63.jpg',
              title: 'UX Designer at DesignHub'
            },
            content: 'Here\'s my take on the latest UI trends for 2025. What do you think about the shift towards more minimalistic designs?',
            image: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e',
            timestamp: '3 hours ago',
            likes: 78,
            comments: 15,
            isBusinessPost: false
          },
          {
            id: 4,
            user: {
              id: 104,
              name: 'DesignHub',
              profilePicture: 'https://randomuser.me/api/portraits/lego/2.jpg',
              title: 'Design Agency'
            },
            content: 'Join our upcoming webinar on "Effective UI/UX Practices for 2025" this Friday at 2 PM EST. Register now to secure your spot!',
            timestamp: '5 hours ago',
            likes: 45,
            comments: 8,
            isBusinessPost: true
          }
        ];
        
        setPosts(mockPosts);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch posts. Please try again later.');
        setLoading(false);
        console.error('Error fetching posts:', err);
      }
    };
    
    fetchPosts();
  }, []);
  
  const handleLike = (postId) => {
    setPosts(posts.map(post => 
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  const renderPostActions = (post) => {
    if (post.isBusinessPost) {
      return (
        <div className="post-actions business-post-actions">
          <Button variant="outline-secondary" size="sm">
            <FontAwesomeIcon icon={faShare} /> Share
          </Button>
          <Button variant="outline-secondary" size="sm">
            <FontAwesomeIcon icon={faBookmark} /> Save
          </Button>
        </div>
      );
    }
    
    return (
      <div className="post-actions">
        <Button 
          variant="outline-primary" 
          size="sm" 
          onClick={() => handleLike(post.id)}
          className="action-button"
        >
          <FontAwesomeIcon icon={faThumbsUp} /> Like ({post.likes})
        </Button>
        <Button variant="outline-secondary" size="sm" className="action-button">
          <FontAwesomeIcon icon={faComment} /> Comment ({post.comments})
        </Button>
        <Button variant="outline-secondary" size="sm" className="action-button">
          <FontAwesomeIcon icon={faShare} /> Share
        </Button>
      </div>
    );
  };

  const renderPostContent = (post) => {
    return (
      <>
        <Card.Text>{post.content}</Card.Text>
        
        {post.image && (
          <div className="post-image-container">
            <img 
              src={post.image} 
              alt="Post content" 
              className="post-image" 
            />
          </div>
        )}
        
        <div className="post-stats">
          {!post.isBusinessPost && (
            <small>
              <FontAwesomeIcon icon={faThumbsUp} /> {post.likes} likes • {post.comments} comments
            </small>
          )}
          <small className="text-muted">{post.timestamp}</small>
        </div>
        
        <hr />
        
        {renderPostActions(post)}
        
        {!post.isBusinessPost && (
          <>
            <hr />
            <Form className="comment-form">
              <div className="d-flex">
                <Image 
                  src="https://randomuser.me/api/portraits/lego/5.jpg" 
                  roundedCircle 
                  className="comment-avatar" 
                />
                <Form.Control 
                  type="text" 
                  placeholder="Write a comment..." 
                  className="rounded-pill" 
                />
              </div>
            </Form>
          </>
        )}
      </>
    );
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
    <Container className="landing-page mt-4">
      <Row>
        <Col>
          <h2 className="mb-4">Latest Posts</h2>
          
          {posts.map(post => (
            <Card key={post.id} className={`mb-4 post-card ${post.isBusinessPost ? 'business-post' : ''}`}>
              <Card.Body>
                <div className="d-flex mb-3 align-items-center">
                  <Image 
                    src={post.user.profilePicture} 
                    roundedCircle 
                    className="me-3 user-avatar" 
                  />
                  <div>
                    <Card.Title className="mb-0">{post.user.name}</Card.Title>
                    <Card.Subtitle className="text-muted user-title">
                      {post.user.title}
                      {post.isBusinessPost && 
                        <Badge bg="success" className="ms-2 business-badge">Business</Badge>
                      }
                    </Card.Subtitle>
                  </div>
                </div>
                
                {renderPostContent(post)}
              </Card.Body>
            </Card>
          ))}
        </Col>
      </Row>
    </Container>
  );
};

export default LandingPage;