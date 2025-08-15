import React, { useState } from 'react';
import {
  Navbar,
  Container,
  Nav,
  Form,
  FormControl,
  Button,
  Dropdown,
  Offcanvas,
  Image
} from 'react-bootstrap';
import {
  FontAwesomeIcon
} from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faUser,
  faFilter,
  faBars,
  faSignInAlt,
  faUserPlus,
  faSignOutAlt
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const [showOffcanvas, setShowOffcanvas] = useState(false);
  const { currentUser, logout, isAuthenticated } = useAuth();

  const handleCloseOffcanvas = () => setShowOffcanvas(false);
  const handleShowOffcanvas = () => setShowOffcanvas(true);

  const handleLogout = () => {
    logout();
    // No need to navigate as the auth context will update and re-render components
  };

  // Profile image placeholder
  const defaultProfileImage = "https://randomuser.me/api/portraits/lego/5.jpg";

  return (
    <>
      <Navbar
        expand="lg"
        className="shadow-sm"
        style={{
          background: 'linear-gradient(to right, #ffffff, #f8fffa)',
          borderBottom: '2px solid #28a745'
        }}
      >
        <Container fluid>
          {/* Logo */}
          <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
            <div className="me-2 d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: '40px', height: '40px', backgroundColor: '#28a745' }}>
              <span className="text-white fw-bold">LC</span>
            </div>
            <span className="fw-bold" style={{ color: '#212529' }}>LogoCompany</span>
          </Navbar.Brand>

          {/* Mobile menu toggle */}
          <div className="d-flex d-lg-none ms-auto">
            <Button
              variant="outline-success"
              className="me-2 d-flex align-items-center justify-content-center"
              style={{ width: '40px', height: '40px', borderRadius: '50%' }}
            >
              <FontAwesomeIcon icon={faSearch} />
            </Button>
            <Button
              variant="outline-success"
              className="me-2 d-flex align-items-center justify-content-center"
              style={{ width: '40px', height: '40px', borderRadius: '50%' }}
              onClick={handleShowOffcanvas}
            >
              <FontAwesomeIcon icon={faBars} />
            </Button>
          </div>

          {/* Desktop menu */}
          <div className="d-none d-lg-flex align-items-center ms-auto">
            {/* Search Bar */}
            <Form className="d-flex me-3 position-relative">
              <FormControl
                type="search"
                placeholder="Search"
                className="rounded-pill"
                aria-label="Search"
                style={{ width: '280px', paddingRight: '40px' }}
              />
              <Button
                variant="success"
                className="position-absolute end-0 d-flex align-items-center justify-content-center"
                style={{ top: '0', bottom: '0', width: '40px', borderRadius: '0 50px 50px 0' }}
              >
                <FontAwesomeIcon icon={faSearch} />
              </Button>
            </Form>

            {/* Filter Button */}
            <Button
              variant="outline-success"
              className="me-3 d-flex align-items-center"
            >
              <FontAwesomeIcon icon={faFilter} className="me-2" />
              Filter
            </Button>

            {/* Authentication buttons or Profile Dropdown */}
            {isAuthenticated ? (
              <Dropdown>
                <Dropdown.Toggle
                  variant="success"
                  id="dropdown-basic"
                  className="d-flex align-items-center"
                >
                  <Image
                    src={defaultProfileImage}
                    roundedCircle
                    width={24}
                    height={24}
                    className="me-2"
                  />
                  {currentUser?.email}
                </Dropdown.Toggle>

                <Dropdown.Menu align="end">
                  <Dropdown.Item as={Link} to="/profile">My Profile</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/settings">Settings</Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout}>
                    <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex">
                <Button
                  variant="outline-success"
                  className="me-2"
                  as={Link}
                  to="/login"
                >
                  <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
                  Login
                </Button>
                <Button
                  variant="success"
                  as={Link}
                  to="/register"
                >
                  <FontAwesomeIcon icon={faUserPlus} className="me-2" />
                  Register
                </Button>
              </div>
            )}
          </div>
        </Container>
      </Navbar>

      {/* Mobile Offcanvas Menu */}
      <Offcanvas show={showOffcanvas} onHide={handleCloseOffcanvas} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Menu</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Form className="mb-3">
            <FormControl
              type="search"
              placeholder="Search"
              className="rounded-pill mb-3"
              aria-label="Search"
            />
            <Button variant="success" className="w-100">
              <FontAwesomeIcon icon={faSearch} className="me-2" />
              Search
            </Button>
          </Form>

          <Button
            variant="outline-success"
            className="mb-3 w-100 d-flex align-items-center justify-content-center"
          >
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            Filter
          </Button>

          <Nav className="flex-column">
            {isAuthenticated ? (
              <>
                <div className="d-flex align-items-center mb-3 p-2 bg-light rounded">
                  <Image
                    src={defaultProfileImage}
                    roundedCircle
                    width={32}
                    height={32}
                    className="me-2"
                  />
                  <span>{currentUser?.email}</span>
                </div>
                <Nav.Link as={Link} to="/profile" className="py-2 border-bottom" onClick={handleCloseOffcanvas}>
                  My Profile
                </Nav.Link>
                <Nav.Link as={Link} to="/settings" className="py-2 border-bottom" onClick={handleCloseOffcanvas}>
                  Settings
                </Nav.Link>
                <Nav.Link onClick={() => { handleLogout(); handleCloseOffcanvas(); }} className="py-2 border-bottom text-danger">
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  Logout
                </Nav.Link>
              </>
            ) : (
              <>
                <Button
                  variant="success"
                  className="mb-3 w-100"
                  as={Link}
                  to="/login"
                  onClick={handleCloseOffcanvas}
                >
                  <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
                  Login
                </Button>
                <Button
                  variant="outline-success"
                  className="w-100"
                  as={Link}
                  to="/register"
                  onClick={handleCloseOffcanvas}
                >
                  <FontAwesomeIcon icon={faUserPlus} className="me-2" />
                  Register
                </Button>
              </>
            )}
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default Header;