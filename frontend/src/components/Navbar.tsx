import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, LogOut, CheckSquare, BarChart3 } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <BootstrapNavbar bg="primary" variant="dark" expand="lg" className="shadow">
      <Container>
        <BootstrapNavbar.Brand 
          href="/" 
          className="fw-bold d-flex align-items-center"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
        >
          <CheckSquare className="me-2" size={24} />
          DominaQuiz
        </BootstrapNavbar.Brand>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          {user ? (
            <>
              <Nav className="me-auto">
                <Nav.Link
                  href="/dashboard"
                  active={isActive('/dashboard')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/dashboard');
                  }}
                  className="d-flex align-items-center"
                >
                  <BarChart3 className="me-1" size={16} />
                  Dashboard
                </Nav.Link>
                <Nav.Link
                  href="/tasks"
                  active={isActive('/tasks')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/tasks');
                  }}
                  className="d-flex align-items-center"
                >
                  <CheckSquare className="me-1" size={16} />
                  Tareas
                </Nav.Link>
              </Nav>
              
              <Nav>
                <NavDropdown
                  title={
                    <span className="d-flex align-items-center">
                      <User className="me-1" size={16} />
                      {user.name}
                    </span>
                  }
                  id="user-dropdown"
                  align="end"
                >
                  <NavDropdown.Item
                    onClick={() => navigate('/profile')}
                    className="d-flex align-items-center"
                  >
                    <User className="me-2" size={16} />
                    Perfil
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item
                    onClick={handleLogout}
                    className="d-flex align-items-center text-danger"
                  >
                    <LogOut className="me-2" size={16} />
                    Cerrar Sesión
                  </NavDropdown.Item>
                </NavDropdown>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link
                href="/login"
                active={isActive('/login')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/login');
                }}
              >
                Iniciar Sesión
              </Nav.Link>
              <Nav.Link
                href="/register"
                active={isActive('/register')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/register');
                }}
              >
                Registrarse
              </Nav.Link>
            </Nav>
          )}
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
