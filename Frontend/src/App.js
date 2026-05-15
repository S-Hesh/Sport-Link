// src/App.js
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LandingPage from '../src/Pages/LandingPage'; // Import LandingPage
import Register from './Components/Register'; // Import Register component
import TaskBar from './Components/TaskBar'; // Import TaskBar component
import HomePage from './Pages/HomePage'; // Import HomePage component
import ProfilePage from './Pages/ProfilePage'; // Import ProfilePage component
import NetworkPage from './Pages/NetworkPage'; // Import NetworkPage component
import PathwaysPage from './Pages/PathwaysPage'; // Import PathwaysPage component
import Settings from './Components/Settings'; // Import settings component
import SearchPage from './Pages/SearchPage';
import ProtectedRoute from './Components/ProtectedRoute';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/taskbar" element={<ProtectedRoute><TaskBar /></ProtectedRoute>} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/profile/:userId?" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/network" element={<ProtectedRoute><NetworkPage /></ProtectedRoute>} />
        <Route path="/pathways" element={<ProtectedRoute><PathwaysPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
};

export default App;
