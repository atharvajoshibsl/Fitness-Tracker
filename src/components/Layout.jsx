import { NavLink } from 'react-router-dom';
import { Home, TrendingUp, User } from 'lucide-react';

function Layout({ children }) {
  const navItems = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/progress', icon: TrendingUp, label: 'Progress' },
    { to: '/settings', icon: User, label: 'Profile' },
  ];

  return (
    <div className="app-container">
      <main className="main-content">{children}</main>
      <nav className="bottom-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Layout;
