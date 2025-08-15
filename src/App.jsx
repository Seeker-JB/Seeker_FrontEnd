import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';

import Header from './components/Header';
import LandingPage from './components/LandingPage';
import RegisterOption from './components/RegisterOption';
import RegisterUser from './components/RegisterUser';
import RegisterBusiness from './components/RegisterBusiness';
import Login from './components/Login';
import LoadPortfolio from './components/Portfolio/LoadPortfolio/Loadportfolio';
import Diagnostics from './components/Diagnostics';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ErrorBoundary>
          <div className="min-h-screen bg-light">
            <Header />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterOption />} />
              <Route path="/register/user" element={<RegisterUser />} />
              <Route path="/register/business" element={<RegisterBusiness />} />
              <Route path="/login" element={<Login />} />
              <Route path="/portfolio/:id?" element={<LoadPortfolio />} />
              <Route path="/diagnostics" element={<Diagnostics />} />
            </Routes>
            <footer className="bg-dark text-white text-center p-3 mt-5">
              <p className="mb-0">© 2025 Our Platform. All rights reserved.</p>
            </footer>
          </div>
        </ErrorBoundary>
      </AuthProvider>
    </Router>
  );
}

export default App;