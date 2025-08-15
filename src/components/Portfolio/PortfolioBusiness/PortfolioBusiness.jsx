import React, { useState, useEffect } from "react";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Image, 
  Modal, 
  Form, 
  Alert,
  Badge
} from "react-bootstrap";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faPlus, 
  faEnvelope,
  faMapMarkerAlt,
  faGlobe,
  faBuilding,
  faBriefcase,
  faNewspaper
} from '@fortawesome/free-solid-svg-icons';
import authService from "../../../services/authService";
import { configuredPostService } from "../../../services/serviceConfig";
import { PostModal, PostDisplay } from "../SharedModals";

const PortfolioBusiness = ({ profile, loadProfile }) => {
  // State for modals and forms - Initialize hooks first
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showPostsModal, setShowPostsModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [jobList, setJobList] = useState([]);
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    description: profile?.description || '',
    city: profile?.city || '',
    state: profile?.state || '',
    country: profile?.country || '',
    website: profile?.website || '',
    profilePicture: null
  });

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    requirements: '',
    location: '',
    salary: '',
    type: 'Full-time'
  });

  // Load jobs and posts on component mount
  useEffect(() => {
    if (!profile?.id) return;
    
    const loadData = async () => {
      try {
        console.log('Loading business data for user ID:', profile.id);
        // TODO: Implement job loading API
        setJobList([]);
        
        // Load posts
        const postsData = await configuredPostService.getAllPostsByUserId(profile.id);
        console.log('Posts loaded for business:', postsData);
        setPosts(postsData || []);
      } catch (error) {
        console.error('Error loading business data:', error);
        setPosts([]);
      }
    };
    loadData();
  }, [profile?.id]);
  
  // Safety check for profile - moved after hooks
  if (!profile) {
    return <div className="text-center p-5">Loading profile...</div>;
  }
  
  const loggedInUserId = localStorage.getItem("userId");
  const isOwner = String(loggedInUserId) === String(profile.id);

  // Form handlers
  const handleProfileChange = (e) => {
    const { name, value, files } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleJobChange = (e) => {
    const { name, value } = e.target;
    setJobForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // CRUD operations
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await authService.updateBusinessProfile(profileForm);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setShowProfileModal(false);
      
      // Reload the profile data to reflect changes
      if (loadProfile) {
        loadProfile(profile.id);
      }
    } catch (error) {
      setMessage({ type: 'danger', text: error.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // TODO: Implement job posting API
      setMessage({ type: 'success', text: 'Job posted successfully!' });
      setShowJobModal(false);
      setEditingJob(null);
      setJobForm({
        title: '',
        description: '',
        requirements: '',
        location: '',
        salary: '',
        type: 'Full-time'
      });
    } catch (error) {
      setMessage({ type: 'danger', text: error.message || 'Failed to post job' });
    } finally {
      setLoading(false);
    }
  };

  const handleJobEdit = (job) => {
    setEditingJob(job);
    setJobForm({
      title: job.title || '',
      description: job.description || '',
      requirements: job.requirements || '',
      location: job.location || '',
      salary: job.salary || '',
      type: job.type || 'Full-time'
    });
    setShowJobModal(true);
  };

  const handleJobDelete = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      setLoading(true);
      try {
        // TODO: Implement job deletion API
        setMessage({ type: 'success', text: 'Job deleted successfully!' });
        setJobList(prev => prev.filter(job => job.id !== jobId));
      } catch (error) {
        setMessage({ type: 'danger', text: error.message || 'Failed to delete job' });
      } finally {
        setLoading(false);
      }
    }
  };

  // Post handlers
  const handlePostSuccess = async () => {
    try {
      console.log('Post created, refreshing posts for user:', profile.id);
      const postsData = await configuredPostService.getAllPostsByUserId(profile.id);
      setPosts(postsData || []);
      setMessage({ type: 'success', text: 'Post created successfully!' });
    } catch (error) {
      console.error('Error refreshing posts:', error);
    }
  };

  const handlePostUpdate = (post) => {
    setEditingPost(post);
    setShowPostsModal(true);
  };

  const handlePostEdit = async () => {
    try {
      const postsData = await configuredPostService.getAllPostsByUserId(profile.id);
      setPosts(postsData || []);
      setEditingPost(null);
      setMessage({ type: 'success', text: 'Post updated successfully!' });
    } catch (error) {
      console.error('Error refreshing posts:', error);
    }
  };

  const handlePostDelete = (postId) => {
    setPosts(prev => prev.filter(post => post.id !== postId));
  };

  return (
    <div className="business-portfolio">
      {/* Message Alert */}
      {message.text && (
        <div className="alert-container">
          <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
            {message.text}
          </Alert>
        </div>
      )}

      {/* Hero Section */}
      <section className="hero-section py-5">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="text-center text-lg-start">
              <div className="hero-content">
                <div className="company-logo-wrapper mb-4">
                  <Image
                    src={profile.profilePictureUrl || '/default-company.png'}
                    alt={profile.name}
                    className="company-logo"
                    roundedCircle
                    width={120}
                    height={120}
                  />
                  {isOwner && (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="edit-logo-btn"
                      onClick={() => setShowProfileModal(true)}
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                  )}
                </div>
                <h1 className="hero-title mb-3">{profile.name}</h1>
                <p className="hero-subtitle mb-4">
                  {profile.description || 'Leading company in innovation and excellence'}
                </p>
                
                <div className="hero-stats mb-4">
                  <div className="stat-item">
                    <div className="stat-number">{jobList.length}</div>
                    <div className="stat-label">Active Jobs</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">50+</div>
                    <div className="stat-label">Employees</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-number">5+</div>
                    <div className="stat-label">Years</div>
                  </div>
                </div>

                <div className="hero-actions">
                  {profile.website && (
                    <Button variant="outline-primary" className="me-3 mb-2" href={profile.website} target="_blank">
                      <FontAwesomeIcon icon={faGlobe} className="me-2" />
                      Visit Website
                    </Button>
                  )}
                  <Button variant="primary" className="contact-btn mb-2">
                    <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                    Contact Us
                  </Button>
                </div>
              </div>
            </Col>
            <Col lg={6} className="text-center">
              <div className="hero-visual">
                <Image
                  src="/business-hero.jpg"
                  alt="Business"
                  className="img-fluid rounded"
                  style={{ maxHeight: '400px' }}
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Quick Info Section */}
      <section className="quick-info-section py-5 bg-light">
        <Container>
          <Row>
            <Col md={4} className="mb-4">
              <div className="info-card text-center">
                <div className="info-icon mb-3">
                  <FontAwesomeIcon icon={faMapMarkerAlt} size="2x" className="text-primary" />
                </div>
                <h5>Location</h5>
                <p>{profile.city}, {profile.state}, {profile.country}</p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="info-card text-center">
                <div className="info-icon mb-3">
                  <FontAwesomeIcon icon={faEnvelope} size="2x" className="text-primary" />
                </div>
                <h5>Email</h5>
                <p>{profile.email}</p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="info-card text-center">
                <div className="info-icon mb-3">
                  <FontAwesomeIcon icon={faGlobe} size="2x" className="text-primary" />
                </div>
                <h5>Website</h5>
                <p>{profile.website || 'Coming Soon'}</p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Main Content Section */}
      <section className="main-content-section py-5">
        <Container>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h3 className="mb-0">
                  <FontAwesomeIcon icon={faBriefcase} className="me-2" />
                  Job Openings
                </h3>
                {isOwner && (
                  <Button 
                    variant="primary" 
                    onClick={() => setShowJobModal(true)}
                  >
                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                    Post New Job
                  </Button>
                )}
              </div>
            </Card.Header>
            <Card.Body>
              {jobList.length > 0 ? (
                <Row>
                  {jobList.map((job, index) => (
                    <Col lg={6} key={index} className="mb-4">
                      <Card className="job-card">
                        <Card.Body>
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h5 className="job-title">{job.title}</h5>
                              <div className="job-badges mb-2">
                                <Badge bg="primary" className="me-2">{job.type}</Badge>
                                <Badge bg="secondary">{job.location}</Badge>
                              </div>
                            </div>
                            {isOwner && (
                              <div className="dropdown">
                                <Button variant="outline-secondary" size="sm" className="dropdown-toggle" data-bs-toggle="dropdown">
                                  <FontAwesomeIcon icon={faEdit} />
                                </Button>
                                <ul className="dropdown-menu">
                                  <li><a className="dropdown-item" href="#" onClick={() => handleJobEdit(job)}>Edit</a></li>
                                  <li><a className="dropdown-item" href="#" onClick={() => handleJobDelete(job.id)}>Delete</a></li>
                                </ul>
                              </div>
                            )}
                          </div>
                          <p className="job-description">{job.description}</p>
                          {job.salary && (
                            <div className="job-salary mb-2">
                              <strong>Salary: {job.salary}</strong>
                            </div>
                          )}
                          <Button variant="outline-primary" size="sm">
                            Apply Now
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <div className="text-center py-5">
                  <FontAwesomeIcon icon={faBriefcase} size="3x" className="text-muted mb-3" />
                  <h4>No job openings yet</h4>
                  <p>Start attracting top talent by posting your first job opening.</p>
                  {isOwner && (
                    <Button 
                      variant="primary" 
                      size="lg"
                      onClick={() => setShowJobModal(true)}
                    >
                      <FontAwesomeIcon icon={faPlus} className="me-2" />
                      Post Your First Job
                    </Button>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Container>
      </section>

      {/* Posts Section */}
      <section className="posts-section py-5">
        <Container>
          <Card>
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h3 className="mb-0">
                  <FontAwesomeIcon icon={faNewspaper} className="me-2" />
                  Company Posts
                </h3>
                {isOwner && (
                  <Button 
                    variant="primary" 
                    onClick={() => setShowPostsModal(true)}
                  >
                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                    Create New Post
                  </Button>
                )}
              </div>
            </Card.Header>
            <Card.Body>
              {posts.length > 0 ? (
                <PostDisplay 
                  posts={posts}
                  isOwner={isOwner}
                  onPostUpdate={handlePostUpdate}
                  onPostDelete={handlePostDelete}
                />
              ) : (
                <div className="text-center py-5">
                  <FontAwesomeIcon icon={faNewspaper} size="3x" className="text-muted mb-3" />
                  <h4>No posts yet</h4>
                  <p>
                    {isOwner ? 'Start sharing company updates and insights!' : 'This company hasn\'t posted anything yet.'}
                  </p>
                  {isOwner && (
                    <Button 
                      variant="outline-primary" 
                      size="lg"
                      onClick={() => setShowPostsModal(true)}
                    >
                      <FontAwesomeIcon icon={faNewspaper} className="me-2" />
                      Create Your First Post
                    </Button>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Container>
      </section>

      {/* About Section */}
      <section className="about-section py-5 bg-light">
        <Container>
          <Row>
            <Col lg={8}>
              <h3 className="mb-4">About {profile.name}</h3>
              <p className="mb-4">
                {profile.description || 'We are a forward-thinking company dedicated to innovation, excellence, and creating meaningful impact in our industry. Our team of passionate professionals works together to deliver exceptional results and drive positive change.'}
              </p>
              
              <h5 className="mb-3">Our Mission</h5>
              <p className="mb-4">To deliver innovative solutions that empower businesses and individuals to achieve their full potential through cutting-edge technology and exceptional service.</p>
              
              <h5 className="mb-3">Our Values</h5>
              <Row>
                <Col md={6} className="mb-3">
                  <div className="value-item">
                    <h6>Excellence</h6>
                    <p>We strive for excellence in everything we do</p>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="value-item">
                    <h6>Collaboration</h6>
                    <p>We believe in the power of teamwork</p>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="value-item">
                    <h6>Innovation</h6>
                    <p>We embrace new ideas and technologies</p>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="value-item">
                    <h6>Integrity</h6>
                    <p>We operate with honesty and transparency</p>
                  </div>
                </Col>
              </Row>
            </Col>
            <Col lg={4}>
              <Card>
                <Card.Body>
                  <h5 className="card-title">Company Statistics</h5>
                  <div className="stats-list">
                    <div className="stat-row d-flex justify-content-between">
                      <span>Founded</span>
                      <strong>2024</strong>
                    </div>
                    <div className="stat-row d-flex justify-content-between">
                      <span>Employees</span>
                      <strong>50+</strong>
                    </div>
                    <div className="stat-row d-flex justify-content-between">
                      <span>Locations</span>
                      <strong>3</strong>
                    </div>
                    <div className="stat-row d-flex justify-content-between">
                      <span>Projects Completed</span>
                      <strong>100+</strong>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact Section */}
      <section className="contact-section py-5">
        <Container>
          <Row className="justify-content-center">
            <Col lg={8} className="text-center">
              <h2 className="mb-4">Get In Touch</h2>
              <p className="mb-5">
                Ready to work with us? Let's discuss how we can help your business grow.
              </p>

              <div className="contact-cards mb-5">
                <Row>
                  <Col md={4} className="mb-4">
                    <div className="contact-card text-center">
                      <div className="contact-icon mb-3">
                        <FontAwesomeIcon icon={faEnvelope} size="2x" className="text-primary" />
                      </div>
                      <h5>Email</h5>
                      <p>{profile.email}</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-4">
                    <div className="contact-card text-center">
                      <div className="contact-icon mb-3">
                        <FontAwesomeIcon icon={faMapMarkerAlt} size="2x" className="text-primary" />
                      </div>
                      <h5>Location</h5>
                      <p>{profile.city}, {profile.state}</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-4">
                    <div className="contact-card text-center">
                      <div className="contact-icon mb-3">
                        <FontAwesomeIcon icon={faGlobe} size="2x" className="text-primary" />
                      </div>
                      <h5>Website</h5>
                      <p>{profile.website || 'Coming Soon'}</p>
                    </div>
                  </Col>
                </Row>
              </div>

              <div className="contact-actions">
                <Button variant="primary" size="lg" className="me-3 mb-2">
                  <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                  Send Message
                </Button>
                {profile.website && (
                  <Button variant="outline-primary" size="lg" href={profile.website} target="_blank" className="mb-2">
                    Visit Website
                  </Button>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Modals */}
      {/* Profile Edit Modal */}
      <Modal show={showProfileModal} onHide={() => setShowProfileModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Company Profile</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleProfileUpdate}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Company Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Company Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={profileForm.description}
                onChange={handleProfileChange}
                required
              />
            </Form.Group>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={profileForm.city}
                    onChange={handleProfileChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    name="state"
                    value={profileForm.state}
                    onChange={handleProfileChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    name="country"
                    value={profileForm.country}
                    onChange={handleProfileChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Website</Form.Label>
              <Form.Control
                type="url"
                name="website"
                value={profileForm.website}
                onChange={handleProfileChange}
                placeholder="https://www.company.com"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Company Logo</Form.Label>
              <Form.Control
                type="file"
                name="profilePicture"
                onChange={handleProfileChange}
                accept="image/*"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowProfileModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Profile'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Job Posting Modal */}
      <Modal show={showJobModal} onHide={() => setShowJobModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingJob ? 'Edit Job Posting' : 'Post New Job'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleJobSubmit}>
          <Modal.Body>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Job Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={jobForm.title}
                    onChange={handleJobChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Job Type</Form.Label>
                  <Form.Select
                    name="type"
                    value={jobForm.type}
                    onChange={handleJobChange}
                    required
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Location</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    value={jobForm.location}
                    onChange={handleJobChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Salary Range</Form.Label>
                  <Form.Control
                    type="text"
                    name="salary"
                    value={jobForm.salary}
                    onChange={handleJobChange}
                    placeholder="e.g., $50,000 - $70,000"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Job Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={jobForm.description}
                onChange={handleJobChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Requirements</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="requirements"
                value={jobForm.requirements}
                onChange={handleJobChange}
                placeholder="List the key requirements for this position"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowJobModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Posting...' : (editingJob ? 'Update Job' : 'Post Job')}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Post Modal */}
      <PostModal
        show={showPostsModal}
        onHide={() => {
          setShowPostsModal(false);
          setEditingPost(null);
        }}
        editingPost={editingPost}
        onPostSuccess={handlePostSuccess}
        onPostUpdate={handlePostEdit}
      />
    </div>
  );
};

export default PortfolioBusiness;
