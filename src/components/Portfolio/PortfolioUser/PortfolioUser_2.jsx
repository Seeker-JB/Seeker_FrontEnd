import React, { useState, useEffect } from "react";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Image, 
  ListGroup, 
  Alert,
  Badge,
  Dropdown,
  Nav,
  Tab
} from "react-bootstrap";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faPlus, 
  faExternalLinkAlt,
  faEllipsisV,
  faUserEdit,
  faGraduationCap,
  faCode,
  faNewspaper,
  faUser,
  faBriefcase,
  faEnvelope,
  faMapMarkerAlt
} from '@fortawesome/free-solid-svg-icons';
import authService from "../../../services/authService";
import { configuredEducationService, configuredProjectService, configuredPostService } from "../../../services/serviceConfig";
import { EducationModal, ProjectModal, ProfileModal, PostModal, PostDisplay } from "../SharedModals";
import PostsDebugger from "../../PostsDebugger";
import { checkAuthStatus } from "../../../utils/authChecker";
import "../../../styles/PortfolioUser/PortfolioUser_1.css";

export default function PortfolioUser_2({ profile, loadProfile }) {
  const loggedInUserId = localStorage.getItem("userId");
  const isOwner = String(loggedInUserId) === String(profile.id);

  // State for modals
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showPostsModal, setShowPostsModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [educationList, setEducationList] = useState([]);
  const [projectList, setProjectList] = useState([]);
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);

  // Load education, projects, and posts on component mount
  useEffect(() => {
    console.log('PortfolioUser_2 useEffect triggered with profile.id:', profile.id);
    console.log('Profile data:', profile);
    
    if (!profile || !profile.id) {
      console.log('No profile or profile.id, skipping data load');
      return;
    }
    
    const loadData = async () => {
      console.log('Loading data for user ID:', profile.id);
      
      // Load each service independently to prevent one failure from breaking everything
      const loadEducation = async () => {
        try {
          const data = await configuredEducationService.getEducationByUserId(profile.id);
          console.log('Education loaded successfully:', data);
          setEducationList(data || []);
        } catch (error) {
          console.error('Error loading education:', error);
          setEducationList([]);
        }
      };
      
      const loadProjects = async () => {
        try {
          const data = await configuredProjectService.getProjectsByUserId(profile.id);
          console.log('Projects loaded successfully:', data);
          setProjectList(data || []);
        } catch (error) {
          console.error('Error loading projects:', error);
          setProjectList([]);
        }
      };
      
      const loadPosts = async () => {
        try {
          const data = await configuredPostService.getAllPostsByUserId(profile.id);
          console.log('Posts loaded successfully:', data);
          setPosts(data || []);
        } catch (error) {
          console.error('Error loading posts:', error);
          console.warn('Posts endpoint may be experiencing issues - continuing without posts');
          setPosts([]);
        }
      };
      
      // Load all data independently
      await Promise.allSettled([
        loadEducation(),
        loadProjects(),
        loadPosts()
      ]);
      
      console.log('Data loading complete');
    };
    loadData();
  }, [profile.id]);

  // Add a function to refresh all data
  const refreshAllData = async () => {
    console.log('Refreshing all data for user ID:', profile.id);
    
    // Refresh each service independently
    const refreshEducation = async () => {
      try {
        const data = await configuredEducationService.getEducationByUserId(profile.id);
        setEducationList(data || []);
      } catch (error) {
        console.error('Error refreshing education:', error);
      }
    };
    
    const refreshProjects = async () => {
      try {
        const data = await configuredProjectService.getProjectsByUserId(profile.id);
        setProjectList(data || []);
      } catch (error) {
        console.error('Error refreshing projects:', error);
      }
    };
    
    const refreshPosts = async () => {
      try {
        const data = await configuredPostService.getAllPostsByUserId(profile.id);
        setPosts(data || []);
      } catch (error) {
        console.error('Error refreshing posts:', error);
      }
    };
    
    // Refresh all data independently
    await Promise.allSettled([
      refreshEducation(),
      refreshProjects(),
      refreshPosts()
    ]);
  };

  // Modal handlers
  const handleProfileSubmit = async (formData) => {
    setLoading(true);
    try {
      // Filter out null and empty values
      const filteredData = {};
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== '') {
          filteredData[key] = formData[key];
        }
      });
      
      const updatedProfile = await authService.updateUserProfile(filteredData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setShowProfileModal(false);
      
                  // Update the profile data without page reload
            if (updatedProfile) {
                console.log('Profile updated successfully:', updatedProfile);
                // Reload the profile data to reflect changes
                if (loadProfile) {
                    loadProfile(profile.id);
                }
            }
    } catch (error) {
      setMessage({ type: 'danger', text: error.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleEducationSubmit = async (formData) => {
    setLoading(true);
    try {
      if (editingEducation) {
        await configuredEducationService.updateEducation(editingEducation.id, formData);
        setMessage({ type: 'success', text: 'Education updated successfully!' });
      } else {
        await configuredEducationService.createEducation({ ...formData, userId: profile.id });
        setMessage({ type: 'success', text: 'Education added successfully!' });
      }
      
      await refreshAllData();
      setShowEducationModal(false);
      setEditingEducation(null);
    } catch (error) {
      setMessage({ type: 'danger', text: error.message || 'Failed to save education' });
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSubmit = async (formData) => {
    setLoading(true);
    try {
      if (editingProject) {
        await configuredProjectService.updateProject(editingProject.id, formData);
        setMessage({ type: 'success', text: 'Project updated successfully!' });
      } else {
        await configuredProjectService.createProject({ ...formData, userId: profile.id });
        setMessage({ type: 'success', text: 'Project added successfully!' });
      }
      
      await refreshAllData();
      setShowProjectModal(false);
      setEditingProject(null);
    } catch (error) {
      setMessage({ type: 'danger', text: error.message || 'Failed to save project' });
    } finally {
      setLoading(false);
    }
  };

  // Edit and Delete handlers
  const handleEducationEdit = (education) => {
    setEditingEducation(education);
    setShowEducationModal(true);
  };

  const handleEducationDelete = async (educationId) => {
    if (window.confirm('Are you sure you want to delete this education?')) {
      setLoading(true);
      try {
        await configuredEducationService.deleteEducation(educationId);
        setMessage({ type: 'success', text: 'Education deleted successfully!' });
        await refreshAllData();
      } catch (error) {
        setMessage({ type: 'danger', text: error.message || 'Failed to delete education' });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleProjectEdit = (project) => {
    setEditingProject(project);
    setShowProjectModal(true);
  };

  const handleProjectDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      setLoading(true);
      try {
        await configuredProjectService.deleteProject(projectId);
        setMessage({ type: 'success', text: 'Project deleted successfully!' });
        await refreshAllData();
      } catch (error) {
        setMessage({ type: 'danger', text: error.message || 'Failed to delete project' });
      } finally {
        setLoading(false);
      }
    }
  };

  // Post handlers
  const handlePostSuccess = async () => {
    try {
      await refreshAllData();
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
      await refreshAllData();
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
    <Container className="portfolio-container mt-4">
      {message.text && (
        <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Header Section with Sidebar Layout */}
      <Row>
        {/* Left Sidebar */}
        <Col lg={4} md={5}>
          <Card className="text-center p-4 shadow-sm mb-4">
            <Image
              src={profile.profilePictureUrl || "/default-avatar.png"}
              roundedCircle
              className="profile-image mb-3 mx-auto"
              style={{ width: '180px', height: '180px', objectFit: 'cover' }}
            />
            <h3 className="mb-2">{profile.name}</h3>
            <p className="text-muted mb-3">{profile.description}</p>
            
            <div className="contact-info mb-3">
              <div className="d-flex align-items-center mb-2">
                <FontAwesomeIcon icon={faEnvelope} className="me-2 text-muted" />
                <small>{profile.email}</small>
              </div>
              <div className="d-flex align-items-center mb-2">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-muted" />
                <small>{profile.city}, {profile.state}, {profile.country}</small>
              </div>
              <div className="d-flex align-items-center">
                <FontAwesomeIcon icon={faUser} className="me-2 text-muted" />
                <small>{profile.gender}</small>
              </div>
            </div>

            <div className="social-links mb-3">
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm me-2">
                  <FontAwesomeIcon icon={faExternalLinkAlt} className="me-1" />
                  LinkedIn
                </a>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="btn btn-outline-dark btn-sm">
                  <FontAwesomeIcon icon={faExternalLinkAlt} className="me-1" />
                  GitHub
                </a>
              )}
            </div>

            {isOwner && (
              <Button 
                variant="outline-primary" 
                size="sm" 
                onClick={() => setShowProfileModal(true)}
                className="w-100"
              >
                <FontAwesomeIcon icon={faUserEdit} className="me-2" />
                Edit Profile
              </Button>
            )}

            <Badge bg="info" className="mt-3">Portfolio Type {profile.portfolio}</Badge>
          </Card>
        </Col>

        {/* Main Content */}
        <Col lg={8} md={7}>
          <Tab.Container id="portfolio-tabs" defaultActiveKey="projects">
            <Card className="shadow-sm">
              <Card.Header className="bg-white">
                <Nav variant="tabs" className="border-0">
                  <Nav.Item>
                    <Nav.Link eventKey="projects" className="border-0">
                      <FontAwesomeIcon icon={faCode} className="me-2" />
                      Projects
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="education" className="border-0">
                      <FontAwesomeIcon icon={faGraduationCap} className="me-2" />
                      Education
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="posts" className="border-0">
                      <FontAwesomeIcon icon={faNewspaper} className="me-2" />
                      Posts
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Header>
              <Card.Body>
                <Tab.Content>
                  {/* Projects Tab */}
                  <Tab.Pane eventKey="projects">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">My Projects</h5>
                      {isOwner && (
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => setShowProjectModal(true)}
                        >
                          <FontAwesomeIcon icon={faPlus} className="me-2" />
                          Add Project
                        </Button>
                      )}
                    </div>
                    <Row>
                      {projectList && projectList.length > 0 ? (
                        projectList.map((proj, index) => (
                          <Col md={6} key={proj.id || index} className="mb-3">
                            <Card className="h-100 project-card">
                              <Card.Body>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <h6 className="card-title mb-0">{proj.title}</h6>
                                  {isOwner && (
                                    <Dropdown>
                                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                                        <FontAwesomeIcon icon={faEllipsisV} />
                                      </Dropdown.Toggle>
                                      <Dropdown.Menu>
                                        <Dropdown.Item onClick={() => handleProjectEdit(proj)}>
                                          <FontAwesomeIcon icon={faEdit} className="me-2" />
                                          Edit
                                        </Dropdown.Item>
                                        <Dropdown.Item 
                                          onClick={() => handleProjectDelete(proj.id)}
                                          className="text-danger"
                                        >
                                          <FontAwesomeIcon icon={faTrash} className="me-2" />
                                          Delete
                                        </Dropdown.Item>
                                      </Dropdown.Menu>
                                    </Dropdown>
                                  )}
                                </div>
                                <p className="card-text text-muted small">{proj.description}</p>
                                <Badge bg="secondary" className="mb-2">Tech: {proj.techStack}</Badge>
                                {proj.projectUrl && (
                                  <div>
                                    <a href={proj.projectUrl} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm">
                                      <FontAwesomeIcon icon={faExternalLinkAlt} className="me-1" />
                                      View Project
                                    </a>
                                  </div>
                                )}
                              </Card.Body>
                            </Card>
                          </Col>
                        ))
                      ) : (
                        <Col>
                          <div className="text-center text-muted py-4">
                            <FontAwesomeIcon icon={faCode} size="3x" className="mb-3 text-muted" />
                            <p>No projects added yet.</p>
                            {isOwner && (
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                onClick={() => setShowProjectModal(true)}
                              >
                                <FontAwesomeIcon icon={faPlus} className="me-2" />
                                Add Your First Project
                              </Button>
                            )}
                          </div>
                        </Col>
                      )}
                    </Row>
                  </Tab.Pane>

                  {/* Education Tab */}
                  <Tab.Pane eventKey="education">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Education</h5>
                      {isOwner && (
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => setShowEducationModal(true)}
                        >
                          <FontAwesomeIcon icon={faPlus} className="me-2" />
                          Add Education
                        </Button>
                      )}
                    </div>
                    <ListGroup>
                      {educationList && educationList.length > 0 ? (
                        educationList.map((edu, index) => (
                          <ListGroup.Item key={edu.id || index} className="d-flex justify-content-between align-items-center">
                            <div className="flex-grow-1">
                              <h6 className="mb-1">{edu.degree} - {edu.stream}</h6>
                              <p className="mb-1 text-muted">{edu.university}</p>
                              <small className="text-muted">
                                {edu.passingYear} {edu.grade && `• Grade: ${edu.grade}`}
                              </small>
                            </div>
                            {isOwner && (
                              <Dropdown>
                                <Dropdown.Toggle variant="outline-secondary" size="sm">
                                  <FontAwesomeIcon icon={faEllipsisV} />
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item onClick={() => handleEducationEdit(edu)}>
                                    <FontAwesomeIcon icon={faEdit} className="me-2" />
                                    Edit
                                  </Dropdown.Item>
                                  <Dropdown.Item 
                                    onClick={() => handleEducationDelete(edu.id)}
                                    className="text-danger"
                                  >
                                    <FontAwesomeIcon icon={faTrash} className="me-2" />
                                    Delete
                                  </Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                            )}
                          </ListGroup.Item>
                        ))
                      ) : (
                        <ListGroup.Item className="text-center text-muted py-4">
                          <FontAwesomeIcon icon={faGraduationCap} size="2x" className="mb-3 text-muted" />
                          <p>No education added yet.</p>
                          {isOwner && (
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => setShowEducationModal(true)}
                            >
                              <FontAwesomeIcon icon={faPlus} className="me-2" />
                              Add Your First Education
                            </Button>
                          )}
                        </ListGroup.Item>
                      )}
                    </ListGroup>
                  </Tab.Pane>

                  {/* Posts Tab */}
                  <Tab.Pane eventKey="posts">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Posts</h5>
                      {isOwner && (
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => setShowPostsModal(true)}
                        >
                          <FontAwesomeIcon icon={faPlus} className="me-2" />
                          Create Post
                        </Button>
                      )}
                    </div>
                    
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
                        <p className="text-muted">
                          {isOwner ? 'Start sharing your thoughts and updates!' : 'This user hasn\'t posted anything yet.'}
                        </p>
                        {isOwner && (
                          <Button variant="outline-primary" onClick={() => setShowPostsModal(true)}>
                            <FontAwesomeIcon icon={faNewspaper} className="me-2" />
                            Create Your First Post
                          </Button>
                        )}
                      </div>
                    )}
                    
                    {/* Debug Tools - Remove after fixing */}
                    {process.env.NODE_ENV === 'development' && (
                      <>
                        <Button 
                          variant="outline-info" 
                          size="sm" 
                          className="mb-3"
                          onClick={() => checkAuthStatus()}
                        >
                          🔐 Check Auth Status (Console)
                        </Button>
                        <PostsDebugger userId={profile.id} />
                      </>
                    )}
                  </Tab.Pane>
                </Tab.Content>
              </Card.Body>
            </Card>
          </Tab.Container>
        </Col>
      </Row>

      {/* Shared Modals */}
      <ProfileModal
        show={showProfileModal}
        onHide={() => setShowProfileModal(false)}
        onSubmit={handleProfileSubmit}
        profile={profile}
        loading={loading}
      />

      <EducationModal
        show={showEducationModal}
        onHide={() => {
          setShowEducationModal(false);
          setEditingEducation(null);
        }}
        onSubmit={handleEducationSubmit}
        education={editingEducation}
        loading={loading}
      />

      <ProjectModal
        show={showProjectModal}
        onHide={() => {
          setShowProjectModal(false);
          setEditingProject(null);
        }}
        onSubmit={handleProjectSubmit}
        project={editingProject}
        loading={loading}
      />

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
    </Container>
  );
};
