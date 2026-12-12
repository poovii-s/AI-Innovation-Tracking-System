import { NAV_ITEMS } from './nav';
import { useAlia } from '@/context/AppContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, backendMode, logout } = useAlia();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const items = NAV_ITEMS(currentUser);
  const initials = currentUser.name
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="alia-shell">
      <aside className={`alia-sidebar${open ? ' open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">
            <i className="bi bi-cpu" />
          </div>
          <div>
            <div className="brand-name">AI ALIA</div>
            <div className="brand-sub">Innovation Platform</div>
          </div>
        </div>
        <nav className="alia-nav">
          {items.map((item) => (
            <a
              key={item.path}
              href="#"
              className={location.pathname === item.path ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.path);
                setOpen(false);
              }}
            >
              <i className={`bi ${item.icon}`} />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="alia-sidebar-footer">
          <div className="alia-user-chip">
            <div className="alia-avatar">{initials}</div>
            <div className="flex-grow-1 min-w-0">
              <div className="name text-truncate">{currentUser.name}</div>
              <div className="role">{currentUser.role}</div>
            </div>
            <button
              className="btn btn-sm btn-outline-light border-0"
              title="Logout"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </aside>
      {open && <div className="alia-backdrop d-lg-none" onClick={() => setOpen(false)} />}
      <div className="alia-main">
        <header className="alia-topbar">
          <button className="btn btn-outline-secondary d-lg-none" onClick={() => setOpen(!open)}>
            <i className="bi bi-list" />
          </button>
          <div className="flex-grow-1">
            <span className="fw-semibold text-dark">{items.find((i) => i.path === location.pathname)?.label ?? 'AI ALIA'}</span>
          </div>
          <span className="badge rounded-pill text-bg-light border d-none d-md-inline">
            <i className="bi bi-person-check me-1" />
            {currentUser.role}
          </span>
          <span className="badge rounded-pill text-bg-light border d-none d-md-inline">
            {backendMode === 'api' ? 'FastAPI + SQL' : 'Demo Mode'}
          </span>
        </header>
        <main className="alia-content">{children}</main>
      </div>
    </div>
  );
}
