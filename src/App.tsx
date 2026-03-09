import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ClockPage from './pages/ClockPage';
import ManagePage from './pages/ManagePage';
import AnalyticsPage from './pages/AnalyticsPage';
import { Clock, Edit3, BarChart3 } from 'lucide-react';

const NavBar: React.FC = () => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <nav className="neon-card shadow-xl border-b-2 border-purple-500/50">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold neon-text text-purple-300">Badgeuse</h1>
            <div className="flex space-x-4">
              <Link
                to="/"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive('/') 
                    ? 'neon-button text-white' 
                    : 'text-purple-300 hover:text-white hover:bg-purple-900/30 hover:shadow-lg hover:shadow-purple-500/25'
                }`}
              >
                <Clock size={18} />
                <span>Pointage</span>
              </Link>
              <Link
                to="/manage"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive('/manage') 
                    ? 'neon-button text-white' 
                    : 'text-purple-300 hover:text-white hover:bg-purple-900/30 hover:shadow-lg hover:shadow-purple-500/25'
                }`}
              >
                <Edit3 size={18} />
                <span>Gestion</span>
              </Link>
              <Link
                to="/analytics"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive('/analytics') 
                    ? 'neon-button text-white' 
                    : 'text-purple-300 hover:text-white hover:bg-purple-900/30 hover:shadow-lg hover:shadow-purple-500/25'
                }`}
              >
                <BarChart3 size={18} />
                <span>Analyse</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen">
        <NavBar />
        <Routes>
          <Route path="/" element={<ClockPage />} />
          <Route path="/manage" element={<ManagePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
