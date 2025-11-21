import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

const PrivateRoute = ({ children }: { children: ReactElement }) => {
  const { token, isAuthenticating } = useAuth();

  if (isAuthenticating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-600 shadow">
          Checking credentials...
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;


