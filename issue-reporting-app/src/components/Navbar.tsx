import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserProfileDropdown from './UserProfileDropdown';

const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  // Safely get user role
  const userRole = user?.user?.role;

  return (
    <nav className="bg-gradient-to-r from-slate-900/90 via-blue-900/85 to-indigo-900/90 backdrop-blur-md text-white shadow-xl border-b border-white/10 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-cyan-300 to-indigo-200 bg-clip-text text-transparent tracking-tight">
            IssueReport SL
          </Link>

          <div className="flex items-center space-x-6">
            {isAuthenticated && userRole ? (
              <>
                <Link to="/announcements" className="text-slate-200 hover:text-cyan-300 transition-colors">
                  Announcements
                </Link>
                
                {userRole === 'Citizen' && (
                  <Link to="/citizen/dashboard" className="text-slate-200 hover:text-cyan-300 transition-colors">
                    My Dashboard
                  </Link>
                )}
                
                {userRole === 'Officer' && (
                  <Link to="/officer/dashboard" className="text-slate-200 hover:text-cyan-300 transition-colors">
                    Officer Dashboard
                  </Link>
                )}

                {userRole === 'Authority' && (
                  <Link to="/authority/dashboard" className="text-slate-200 hover:text-cyan-300 transition-colors">
                    My Assignments
                  </Link>
                )}
                
                {userRole === 'Admin' && (
                  <>
                    <Link to="/admin/dashboard" className="text-slate-200 hover:text-cyan-300 transition-colors">
                      Dashboard
                    </Link>
                    <Link to="/admin/users" className="text-slate-200 hover:text-cyan-300 transition-colors">
                      Users
                    </Link>
                    <Link to="/admin/authorities" className="text-slate-200 hover:text-cyan-300 transition-colors">
                      Authorities
                    </Link>
                    <Link to="/admin/reports" className="text-slate-200 hover:text-cyan-300 transition-colors">
                      Reports
                    </Link>
                  </>
                )}

                <UserProfileDropdown />
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-200 hover:text-cyan-300 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-white px-4 py-2 rounded-lg shadow-lg shadow-cyan-500/20 font-medium transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
