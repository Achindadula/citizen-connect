import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserProfileDropdown from './UserProfileDropdown';

const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  // Safely get user role
  const userRole = user?.user?.role;

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold">
            IssueReport SL
          </Link>

          <div className="flex items-center space-x-6">
            {isAuthenticated && userRole ? (
              <>
                <Link to="/announcements" className="hover:text-blue-200">
                  Announcements
                </Link>
                
                {userRole === 'Citizen' && (
                  <Link to="/citizen/dashboard" className="hover:text-blue-200">
                    My Dashboard
                  </Link>
                )}
                
                {userRole === 'Officer' && (
                  <Link to="/officer/dashboard" className="hover:text-blue-200">
                    Officer Dashboard
                  </Link>
                )}

                {userRole === 'Authority' && (
                  <Link to="/authority/dashboard" className="hover:text-blue-200">
                    My Assignments
                  </Link>
                )}
                
                {userRole === 'Admin' && (
                  <>
                    <Link to="/admin/dashboard" className="hover:text-blue-200">
                      Dashboard
                    </Link>
                    <Link to="/admin/users" className="hover:text-blue-200">
                      Users
                    </Link>
                    <Link to="/admin/authorities" className="hover:text-blue-200">
                      Authorities
                    </Link>
                    <Link to="/admin/reports" className="hover:text-blue-200">
                      Reports
                    </Link>
                  </>
                )}

                <UserProfileDropdown />
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50"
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
