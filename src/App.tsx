import { Navigate, Route, Routes } from 'react-router-dom';

import PrivateRoute from './components/routing/PrivateRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminDataProvider } from './context/AdminDataContext';
import AdminLayout from './layouts/AdminLayout';
import ChefsPage from './pages/ChefsPage';
import DashboardPage from './pages/DashboardPage';
import EarningsPage from './pages/EarningsPage';
import LoginPage from './pages/LoginPage';
import MenuFormPage from './pages/Menu/MenuFormPage';
import MenuPage from './pages/Menu/MenuPage';
import OrderDetailsPage from './pages/Orders/OrderDetailsPage';
import OrdersPage from './pages/Orders/OrdersPage';
import UsersPage from './pages/UsersPage';
import CancelledOrdersPage from './pages/Orders/CancelledOrdersPage';
import SettingsPage from './pages/SettingsPage';

const App = () => (
  <AuthProvider>
    <AdminDataProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/chefs" element={<ChefsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/cancelled-orders" element={<CancelledOrdersPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/add" element={<MenuFormPage mode="create" />} />
          <Route path="/menu/:itemId/edit" element={<MenuFormPage mode="edit" />} />
          <Route path="/earnings" element={<EarningsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AdminDataProvider>
  </AuthProvider>
);

export default App;


