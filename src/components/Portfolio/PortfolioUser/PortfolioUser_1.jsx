import React, { useState, useEffect, useCallback } from "react";
import {
    Container, Row, Col, Card, Button, Image, ListGroup, Alert, Badge, Dropdown, ProgressBar, Modal
} from "react-bootstrap";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faEdit, faTrash, faPlus, faExternalLinkAlt, faEllipsisV, faUserEdit, faGraduationCap, faCode,
    faNewspaper, faUser, faBriefcase, faEnvelope, faMapMarkerAlt, faStar, faHeart,
    faGlobe, faDownload, faArrowRight, faCalendarAlt, faUniversity, faAward
} from '@fortawesome/free-solid-svg-icons';
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';
import authService from "../../../services/authService";
import { configuredEducationService, configuredProjectService, configuredPostService } from "../../../services/serviceConfig";
import { EducationModal, ProjectModal, ProfileModal, PostModal, PostDisplay } from "../SharedModals";
import "../../../styles/PortfolioUser/PortfolioUser_1.css";

export default function PortfolioUser_1({ profile, loadProfile }) {
    const loggedInUserId = localStorage.getItem("userId");
    const isOwner = String(loggedInUserId) === String(profile.id);

    // State declarations
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showEducationModal, setShowEducationModal] = useState(false);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showPostsModal, setShowPostsModal] = useState(false);
    const [editingEducation, setEditingEducation] = useState(null);
    const [editingProject, setEditingProject] = useState(null);
    const [editingPost, setEditingPost] = useState(null);

    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);

    const [educationList, setEducationList] = useState([]);
    const [projectList, setProjectList] = useState([]);
    const [posts, setPosts] = useState([]);

    /**
     * Single function to load all related data
     */
    const loadAllData = useCallback(async () => {
        if (!profile?.id) {
            console.log('No profile ID available, skipping data load');
            return;
        }

        try {
            console.log(`Loading portfolio data for user ID: ${profile.id}`);
            setLoading(true);

            const [educationData, projectData, postsData] = await Promise.all([
                configuredEducationService.getEducationByUserId(profile.id),
                configuredProjectService.getProjectsByUserId(profile.id),
                configuredPostService.getAllPostsByUserId(profile.id)
            ]);

            console.log('Portfolio data loaded:', {
                education: educationData,
                projects: projectData,
                posts: postsData
            });

            setEducationList(educationData || []);
            setProjectList(projectData || []);
            setPosts(postsData || []);
        } catch (error) {
            console.error("Error loading portfolio data:", error);
            setEducationList([]);
            setProjectList([]);
            setPosts([]);
        } finally {
            setLoading(false);
        }
    }, [profile?.id]);

    /**
     * Load data when profile.id changes
     */
    useEffect(() => {
        console.log('PortfolioUser_1 useEffect triggered with profile:', profile);
        if (profile && profile.id) {
            loadAllData();
        }
    }, [profile?.id, loadAllData]);

    // --- Example update handlers using loadAllData ---
    const handleProfileSubmit = async (formData) => {
        setLoading(true);
        try {
            const filteredData = Object.fromEntries(
                Object.entries(formData).filter(([_, v]) => v !== null && v !== "")
            );

            const updatedProfile = await authService.updateUserProfile(filteredData);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setShowProfileModal(false);

            if (updatedProfile && loadProfile) {
                await loadProfile(profile.id);
            }
            await loadAllData();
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
            setShowEducationModal(false);
            setEditingEducation(null);
            await loadAllData();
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
            setShowProjectModal(false);
            setEditingProject(null);
            await loadAllData();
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
        if (window.confirm('Are you sure you want to delete this education entry?')) {
            try {
                await configuredEducationService.deleteEducation(educationId);
                setMessage({ type: 'success', text: 'Education deleted successfully!' });
                // Refresh all data to ensure consistency
                await loadAllData();
            } catch (error) {
                setMessage({ type: 'danger', text: error.message || 'Failed to delete education' });
            }
        }
    };

    const handleProjectEdit = (project) => {
        setEditingProject(project);
        setShowProjectModal(true);
    };

    const handleProjectDelete = async (projectId) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await configuredProjectService.deleteProject(projectId);
                setMessage({ type: 'success', text: 'Project deleted successfully!' });
                // Refresh all data to ensure consistency
                await loadAllData();
            } catch (error) {
                setMessage({ type: 'danger', text: error.message || 'Failed to delete project' });
            }
        }
    };

    // Post handlers
    const handlePostSuccess = async () => {
        try {
            await loadAllData();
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
            await loadAllData();
            setEditingPost(null);
            setMessage({ type: 'success', text: 'Post updated successfully!' });
        } catch (error) {
            console.error('Error refreshing posts:', error);
        }
    };

    const handlePostDelete = (postId) => {
        setPosts(prev => prev.filter(post => post.id !== postId));
    };

    // Calculate age from date of birth
    const calculateAge = (dob) => {
        if (!dob) return null;
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    return (
        <div className="portfolio-wrapper">
            {/* Message Alert */}
            {message.text && (
                <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })}>
                    {message.text}
                </Alert>
            )}

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-background"></div>
                <Container>
                    <Row className="align-items-center min-vh-100">
                        <Col lg={8} className="text-center text-lg-start">
                            <div className="hero-content">
                                <div className="profile-image-container mb-4">
                                    <Image
                                        src={profile.profilePictureUrl || '/default-avatar.png'}
                                        alt={profile.name}
                                        className="hero-profile-image"
                                        roundedCircle
                                    />
                                    {isOwner && (
                                        <Button
                                            variant="outline-light"
                                            size="sm"
                                            className="edit-profile-btn"
                                            onClick={() => setShowProfileModal(true)}
                                        >
                                            <FontAwesomeIcon icon={faEdit} />
                                        </Button>
                                    )}
                                </div>
                                <h1 className="hero-title mb-3">{profile.name}</h1>
                                <p className="hero-subtitle mb-4">{profile.description || 'Passionate developer creating amazing digital experiences'}</p>

                                <div className="hero-stats mb-4">
                                    <div className="stat-item">
                                        <span className="stat-number">{projectList.length}</span>
                                        <span className="stat-label">Projects</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-number">{educationList.length}</span>
                                        <span className="stat-label">Education</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-number">{posts.length}</span>
                                        <span className="stat-label">Posts</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-number">{calculateAge(profile.dob) || 'N/A'}</span>
                                        <span className="stat-label">Years Old</span>
                                    </div>
                                </div>

                                <div className="hero-actions">
                                    {profile.githubUrl && (
                                        <Button variant="outline-light" className="me-3" href={profile.githubUrl} target="_blank">
                                            <FontAwesomeIcon icon={faGithub} className="me-2" />
                                            GitHub
                                        </Button>
                                    )}
                                    {profile.linkedinUrl && (
                                        <Button variant="outline-light" className="me-3" href={profile.linkedinUrl} target="_blank">
                                            <FontAwesomeIcon icon={faLinkedin} className="me-2" />
                                            LinkedIn
                                        </Button>
                                    )}
                                    <Button variant="primary" className="download-cv-btn">
                                        <FontAwesomeIcon icon={faDownload} className="me-2" />
                                        Download CV
                                    </Button>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* About Section */}
            <section className="about-section py-5">
                <Container>
                    <Row>
                        <Col lg={8} className="mx-auto text-center">
                            <h2 className="section-title mb-4">About Me</h2>
                            <div className="about-content">
                                <p className="about-text mb-4">
                                    {profile.description || 'I am a passionate and dedicated developer with a strong foundation in modern web technologies. I love creating innovative solutions and bringing ideas to life through code.'}
                                </p>

                                <Row className="about-details">
                                    <Col md={4} className="mb-3">
                                        <div className="detail-item">
                                            <FontAwesomeIcon icon={faMapMarkerAlt} className="detail-icon" />
                                            <div>
                                                <h6>Location</h6>
                                                <p>{profile.city}, {profile.state}, {profile.country}</p>
                                            </div>
                                        </div>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <div className="detail-item">
                                            <FontAwesomeIcon icon={faEnvelope} className="detail-icon" />
                                            <div>
                                                <h6>Email</h6>
                                                <p>{profile.email}</p>
                                            </div>
                                        </div>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <div className="detail-item">
                                            <FontAwesomeIcon icon={faUser} className="detail-icon" />
                                            <div>
                                                <h6>Gender</h6>
                                                <p>{profile.gender}</p>
                                            </div>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Projects Section */}
            <section className="projects-section py-5 bg-light">
                <Container>
                    <Row className="mb-4">
                        <Col className="text-center">
                            <h2 className="section-title">Featured Projects</h2>
                            <p className="section-subtitle">Some of my recent work and personal projects</p>
                        </Col>
                    </Row>

                    {isOwner && (
                        <Row className="mb-4">
                            <Col className="text-center">
                                <Button variant="primary" onClick={() => setShowProjectModal(true)}>
                                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                                    Add New Project
                                </Button>
                            </Col>
                        </Row>
                    )}

                    <Row>
                        {projectList.length > 0 ? (
                            projectList.map((project, index) => (
                                <Col lg={4} md={6} className="mb-4" key={project.id}>
                                    <Card className="project-card h-100">
                                        <div className="project-card-header">
                                            <h5 className="project-title">{project.title}</h5>
                                            {isOwner && (
                                                <Dropdown>
                                                    <Dropdown.Toggle variant="link" className="project-actions">
                                                        <FontAwesomeIcon icon={faEllipsisV} />
                                                    </Dropdown.Toggle>
                                                    <Dropdown.Menu>
                                                        <Dropdown.Item onClick={() => handleProjectEdit(project)}>
                                                            <FontAwesomeIcon icon={faEdit} className="me-2" />
                                                            Edit
                                                        </Dropdown.Item>
                                                        <Dropdown.Item onClick={() => handleProjectDelete(project.id)}>
                                                            <FontAwesomeIcon icon={faTrash} className="me-2" />
                                                            Delete
                                                        </Dropdown.Item>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                            )}
                                        </div>
                                        <Card.Body className="d-flex flex-column">
                                            <p className="project-description flex-grow-1">{project.description}</p>
                                            <div className="project-tech-stack mb-3">
                                                {project.techStack.split(',').map((tech, i) => (
                                                    <Badge key={i} bg="primary" className="me-1 mb-1">
                                                        {tech.trim()}
                                                    </Badge>
                                                ))}
                                            </div>
                                            {project.projectUrl && (
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    href={project.projectUrl}
                                                    target="_blank"
                                                    className="project-link"
                                                >
                                                    <FontAwesomeIcon icon={faExternalLinkAlt} className="me-2" />
                                                    View Project
                                                </Button>
                                            )}
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))
                        ) : (
                            <Col className="text-center">
                                <div className="empty-state">
                                    <FontAwesomeIcon icon={faCode} size="3x" className="text-muted mb-3" />
                                    <h5>No Projects Yet</h5>
                                    <p className="text-muted">Start showcasing your work by adding your first project.</p>
                                    {isOwner && (
                                        <Button variant="primary" onClick={() => setShowProjectModal(true)}>
                                            <FontAwesomeIcon icon={faPlus} className="me-2" />
                                            Add Project
                                        </Button>
                                    )}
                                </div>
                            </Col>
                        )}
                    </Row>
                </Container>
            </section>

            {/* Posts Section */}
            <section className="posts-section py-5 bg-light">
                <Container>
                    <Row className="mb-4">
                        <Col className="text-center">
                            <h2 className="section-title">Posts</h2>
                            <p className="section-subtitle">My thoughts, updates, and insights</p>
                        </Col>
                    </Row>

                    {isOwner && (
                        <Row className="mb-4">
                            <Col className="text-center">
                                <Button variant="primary" onClick={() => setShowPostsModal(true)}>
                                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                                    Create New Post
                                </Button>
                            </Col>
                        </Row>
                    )}

                    {posts.length > 0 ? (
                        <PostDisplay 
                            posts={posts}
                            isOwner={isOwner}
                            onPostUpdate={handlePostUpdate}
                            onPostDelete={handlePostDelete}
                        />
                    ) : (
                        <Row className="mb-4">
                            <Col className="text-center">
                                <div className="py-5">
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
                            </Col>
                        </Row>
                    )}
                </Container>
            </section>

            {/* Education Section */}
            <section className="education-section py-5">
                <Container>
                    <Row className="mb-4">
                        <Col className="text-center">
                            <h2 className="section-title">Education</h2>
                            <p className="section-subtitle">My academic journey and qualifications</p>
                        </Col>
                    </Row>

                    {isOwner && (
                        <Row className="mb-4">
                            <Col className="text-center">
                                <Button variant="primary" onClick={() => setShowEducationModal(true)}>
                                    <FontAwesomeIcon icon={faPlus} className="me-2" />
                                    Add Education
                                </Button>
                            </Col>
                        </Row>
                    )}

                    <Row>
                        <Col lg={8} className="mx-auto">
                            {educationList.length > 0 ? (
                                <div className="education-timeline">
                                    {educationList.map((education, index) => (
                                        <div className="timeline-item" key={education.id}>
                                            <div className="timeline-marker"></div>
                                            <div className="timeline-content">
                                                <div className="timeline-header">
                                                    <h5 className="timeline-title">{education.degree}</h5>
                                                    {isOwner && (
                                                        <Dropdown>
                                                            <Dropdown.Toggle variant="link" className="timeline-actions">
                                                                <FontAwesomeIcon icon={faEllipsisV} />
                                                            </Dropdown.Toggle>
                                                            <Dropdown.Menu>
                                                                <Dropdown.Item onClick={() => handleEducationEdit(education)}>
                                                                    <FontAwesomeIcon icon={faEdit} className="me-2" />
                                                                    Edit
                                                                </Dropdown.Item>
                                                                <Dropdown.Item onClick={() => handleEducationDelete(education.id)}>
                                                                    <FontAwesomeIcon icon={faTrash} className="me-2" />
                                                                    Delete
                                                                </Dropdown.Item>
                                                            </Dropdown.Menu>
                                                        </Dropdown>
                                                    )}
                                                </div>
                                                <p className="timeline-subtitle">{education.stream}</p>
                                                <div className="timeline-details">
                                                    <div className="detail-row">
                                                        <FontAwesomeIcon icon={faUniversity} className="detail-icon" />
                                                        <span>{education.university}</span>
                                                    </div>
                                                    <div className="detail-row">
                                                        <FontAwesomeIcon icon={faCalendarAlt} className="detail-icon" />
                                                        <span>{education.passingYear}</span>
                                                    </div>
                                                    {education.grade && (
                                                        <div className="detail-row">
                                                            <FontAwesomeIcon icon={faAward} className="detail-icon" />
                                                            <span>{education.grade}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state text-center">
                                    <FontAwesomeIcon icon={faGraduationCap} size="3x" className="text-muted mb-3" />
                                    <h5>No Education Added</h5>
                                    <p className="text-muted">Add your educational background to showcase your qualifications.</p>
                                    {isOwner && (
                                        <Button variant="primary" onClick={() => setShowEducationModal(true)}>
                                            <FontAwesomeIcon icon={faPlus} className="me-2" />
                                            Add Education
                                        </Button>
                                    )}
                                </div>
                            )}
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Contact Section */}
            <section className="contact-section py-5 bg-light">
                <Container>
                    <Row>
                        <Col lg={8} className="mx-auto text-center">
                            <h2 className="section-title mb-4">Get In Touch</h2>
                            <p className="section-subtitle mb-5">I'm always open to discussing new opportunities and interesting projects.</p>

                            <div className="contact-info">
                                <Row>
                                    <Col md={4} className="mb-3">
                                        <div className="contact-item">
                                            <FontAwesomeIcon icon={faEnvelope} className="contact-icon" />
                                            <h6>Email</h6>
                                            <p>{profile.email}</p>
                                        </div>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <div className="contact-item">
                                            <FontAwesomeIcon icon={faMapMarkerAlt} className="contact-icon" />
                                            <h6>Location</h6>
                                            <p>{profile.city}, {profile.state}</p>
                                        </div>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <div className="contact-item">
                                            <FontAwesomeIcon icon={faGlobe} className="contact-icon" />
                                            <h6>Available</h6>
                                            <p>For opportunities</p>
                                        </div>
                                    </Col>
                                </Row>
                            </div>

                            <div className="social-links mt-4">
                                {profile.githubUrl && (
                                    <Button variant="outline-dark" className="me-3" href={profile.githubUrl} target="_blank">
                                        <FontAwesomeIcon icon={faGithub} />
                                    </Button>
                                )}
                                {profile.linkedinUrl && (
                                    <Button variant="outline-primary" className="me-3" href={profile.linkedinUrl} target="_blank">
                                        <FontAwesomeIcon icon={faLinkedin} />
                                    </Button>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>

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

            {/* Posts Modal */}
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
