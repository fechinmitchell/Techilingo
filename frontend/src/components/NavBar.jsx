import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Learn', icon: '🏠' },
  { to: '/plan', label: 'Plan', icon: '📅' },
  { to: '/progress', label: 'Progress', icon: '📈' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function NavBar() {
  return (
    <nav className="navbar">
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon" aria-hidden>{l.icon}</span>
          <span>{l.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
