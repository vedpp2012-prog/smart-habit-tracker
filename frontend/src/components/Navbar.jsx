import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
      toast.success('Logged out. See you soon! 👋');
    } catch {
      toast.error('Logout failed');
    }
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/habits', label: 'Habits', icon: '📋' },
    { path: '/achievements', label: 'Achievements', icon: '🏆' },
  ];

  return (
    <nav className="navbar glass">
      <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
        <span className="logo-icon">🎯</span>
        <span className="brand-name">HabitForge</span>
      </div>

      <div className="navbar-links">
        {navLinks.map(link => (
          <button
            key={link.path}
            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            onClick={() => navigate(link.path)}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </button>
        ))}
      </div>

      <div className="navbar-user">
        <span className="user-email">{user?.email?.split('@')[0]}</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
