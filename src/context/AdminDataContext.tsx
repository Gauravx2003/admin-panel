import { createContext, useContext, useEffect, useState } from 'react';

import {
  fetchEarningsAnalytics,
  fetchCategoriesFromItems,
  fetchChefs,
  fetchDeliveredOrders,
  fetchDashboard,
  fetchMenus,
  fetchOrders,
  fetchUsers,
  setChefActive,
  setMenuActive,
  setUserActive,
  toggleUserBlock as toggleUserBlockApi,
} from '../services/adminApi';
import * as api from '../services/adminApi';
import type {
  Category,
  Chef,
  DashboardStats,
  MenuItem,
  Order,
  RevenueByChef,
  RevenueByPeriod,
  User,
} from '../types';

interface AdminDataContextValue {
  stats: DashboardStats | null;
  statsLoading: boolean;
  statsError: string | null;

  users: User[];
  usersLoading: boolean;
  usersError: string | null;
  toggleUserStatus: (userId: string, active: boolean) => Promise<void>;
  toggleUserBlock: (userId: string, blocked: boolean) => Promise<void>;
  chefs: Chef[];
  chefsLoading: boolean;
  chefsError: string | null;
  toggleChefStatus: (chefId: string, nextStatus: Chef['status']) => Promise<void>;

  orders: Order[];
  ordersLoading: boolean;
  ordersError: string | null;
  refreshOrders: (status?: Order['status']) => Promise<void>;

  menuItems: MenuItem[];
  menuLoading: boolean;
  menuError: string | null;
  toggleMenuItemStatus: (itemId: string, nextStatus: MenuItem['status']) => Promise<void>;

  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  addCategoryLocal: (payload: Omit<Category, 'id'>) => void;
  updateCategoryLocal: (categoryId: string, payload: Partial<Category>) => void;
  deleteCategoryLocal: (categoryId: string) => void;

  revenuePeriods: RevenueByPeriod[];
  revenueByChef: RevenueByChef[];
  earningsAnalytics: {
    totalRevenue: number;
    totalDelivery: number;
    totalTax: number;
    netEarnings: number;
  } | null;
  earningsLoading: boolean;
  earningsError: string | null;
}

const AdminDataContext = createContext<AdminDataContextValue | undefined>(undefined);

export const AdminDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [chefs, setChefs] = useState<Chef[]>([]);
  const [chefsLoading, setChefsLoading] = useState(false);
  const [chefsError, setChefsError] = useState<string | null>(null);


  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [revenuePeriods, setRevenuePeriods] = useState<RevenueByPeriod[]>([]);
  const [revenueByChef, setRevenueByChef] = useState<RevenueByChef[]>([]);
  const [earningsAnalytics, setEarningsAnalytics] = useState<{
    totalRevenue: number;
    totalDelivery: number;
    totalTax: number;
    netEarnings: number;
  } | null>(null);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [earningsError, setEarningsError] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      setStatsLoading(true);
      setStatsError(null);
      const { stats: loadedStats } = await fetchDashboard();
      setStats(loadedStats);
    } catch (error) {
      setStatsError(error instanceof Error ? error.message : 'Failed to load dashboard');
    } finally {
      setStatsLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      setUsersError(null);
      const loaded = await fetchUsers();
      setUsers(loaded);
    } catch (error) {
      setUsersError(error instanceof Error ? error.message : 'Failed to load users');
    } finally {
      setUsersLoading(false);
    }
  };

  const loadChefs = async () => {
    try {
      setChefsLoading(true);
      setChefsError(null);
      const loaded = await fetchChefs();
      setChefs(loaded);
    } catch (error) {
      setChefsError(error instanceof Error ? error.message : 'Failed to load chefs');
    } finally {
      setChefsLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      setOrdersLoading(true);
      setOrdersError(null);
      const loaded = await fetchOrders();
      setOrders(loaded);
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : 'Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadMenus = async () => {
    try {
      setMenuLoading(true);
      setMenuError(null);
      const loaded = await fetchMenus();
      setMenuItems(loaded);
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : 'Failed to load menus');
    } finally {
      setMenuLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError(null);
      const loaded = await fetchCategoriesFromItems();
      setCategories(loaded);
    } catch (error) {
      setCategoriesError(error instanceof Error ? error.message : 'Failed to load categories');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const loadEarnings = async () => {
    try {
      setEarningsLoading(true);
      setEarningsError(null);
      const analytics = await fetchEarningsAnalytics();
      setRevenuePeriods(analytics.revenuePeriods);
      setRevenueByChef(analytics.revenueByChef);
      setEarningsAnalytics(analytics.summary);
    } catch (error) {
      setEarningsError(error instanceof Error ? error.message : 'Failed to load earnings');
    } finally {
      setEarningsLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
    void loadUsers();
    void loadChefs();
    void loadOrders();
    void loadMenus();
    void loadCategories();
    void loadEarnings();
  }, []);

  const toggleUserStatus = async (userId: string, active: boolean) => {
    try {
      await setUserActive(userId, active);
      await loadUsers();
    } catch (err) {
      console.error('Failed to toggle user status:', err);
      setUsersError('Failed to update user status');
    }
  };

  const toggleUserBlock = async (userId: string, blocked: boolean) => {
    try {
      await toggleUserBlockApi(userId, blocked);
      await loadUsers();
    } catch (err: any) {
      console.error('Failed to toggle user block status:', err);
      console.error('Error details:', err.response?.data || err.message);
      setUsersError(`Failed to update user block status: ${err.response?.data?.message || err.message}`);
    }
  };

  const toggleChefStatus = async (chefId: string, nextStatus: Chef['status']) => {
    const active = nextStatus === 'active';
    await setChefActive(chefId, active);
    setChefs((prev) => prev.map((chef) => (chef.id === chefId ? { ...chef, status: nextStatus } : chef)));
  };

  const refreshOrders = async (status?: Order['status']) => {
    try {
      setOrdersLoading(true);
      setOrdersError(null);
      const loaded = await fetchOrders({ status: status });
      setOrders(loaded);
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : 'Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  };

  const toggleMenuItemStatus = async (itemId: string, nextStatus: MenuItem['status']) => {
    const active = nextStatus === 'available';
    await setMenuActive(itemId, active);
    setMenuItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, status: nextStatus } : item)));
  };

  const addCategoryLocal = (payload: Omit<Category, 'id'>) => {
    const category: Category = { ...payload, id: `CAT-${Date.now()}` };
    setCategories((prev) => [category, ...prev]);
  };

  const updateCategoryLocal = (categoryId: string, payload: Partial<Category>) => {
    setCategories((prev) => prev.map((category) => (category.id === categoryId ? { ...category, ...payload } : category)));
  };

  const deleteCategoryLocal = (categoryId: string) => {
    setCategories((prev) => prev.filter((category) => category.id !== categoryId));
  };

  return (
    <AdminDataContext.Provider
      value={{
        stats,
        statsLoading,
        statsError,
        users,
        usersLoading,
        usersError,
        toggleUserStatus,
        toggleUserBlock,
        chefs,
        chefsLoading,
        chefsError,
        toggleChefStatus,
        orders,
        ordersLoading,
        ordersError,
        refreshOrders,
        menuItems,
        menuLoading,
        menuError,
        toggleMenuItemStatus,
        categories,
        categoriesLoading,
        categoriesError,
        addCategoryLocal,
        updateCategoryLocal,
        deleteCategoryLocal,
        revenuePeriods,
        revenueByChef,
        earningsAnalytics,
        earningsLoading,
        earningsError,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
};

export const useAdminData = () => {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used within AdminDataProvider');
  }
  return context;
};


