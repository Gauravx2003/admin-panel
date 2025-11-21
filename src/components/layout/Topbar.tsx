import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/users': 'Users Management',
  '/chefs': 'Chefs Management',
  '/orders': 'Orders Management',
  '/menu': 'Menu Management',
  '/menu/add': 'Add Menu Item',
  '/menu/edit': 'Edit Menu Item',
  '/categories': 'Categories',
  '/earnings': 'Earnings Summary',
};

const Topbar = () => {
  const location = useLocation();
  const { admin } = useAuth();
  const title = useMemo(() => {
    if (location.pathname.startsWith('/orders/')) {
      return 'Order Details';
    }
    if (location.pathname.startsWith('/menu/') && location.pathname.endsWith('/edit')) {
      return 'Edit Menu Item';
    }
    return pageTitles[location.pathname] ?? 'Welcome back';
  }, [location.pathname]);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-500">Admin</p>
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 rounded-full bg-primary-50 px-3 py-1">
          <div className="h-8 w-8 rounded-full bg-primary-500 text-center text-sm font-semibold leading-8 text-white">
            {admin?.name
              ?.split(' ')
              .map((word) => word[0])
              .join('')
              .slice(0, 2)
              .toUpperCase() || 'MK'}
          </div>
          <div>
            <p className="text-sm font-medium text-primary-700">{admin?.name ?? 'Admin'}</p>
            <p className="text-xs text-primary-500">{admin?.email ?? 'admin@momskitchen.com'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;


