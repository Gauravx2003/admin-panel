import { NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Users', to: '/users' },
  { label: 'Chefs', to: '/chefs' },
  { label: 'Orders', to: '/orders' },
  { label: 'Cancelled Orders', to: '/cancelled-orders' },
  { label: 'Menu', to: '/menu' },
  { label: 'Earnings', to: '/earnings' },
  { label: 'Settings', to: '/settings' },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-white px-4 py-6">
      <div className="mb-8 px-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-500">Mom’s Kitchen</p>
        <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `rounded-lg px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-primary-50 text-primary-600' : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="mt-6 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;


