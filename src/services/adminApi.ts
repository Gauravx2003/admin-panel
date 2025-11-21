import apiClient from '../lib/apiClient';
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

type BackendUser = {
  _id: string;
  name: string;
  email?: string;
  phone_number?: string;
  is_active: boolean;
};

type BackendMom = {
  _id: string;
  user_id: {
    _id: string;
    name: string;
    phone_number?: string;
    is_active: boolean;
  };
  business_name?: string;
  description?: string;
    is_active: boolean;
    totalOrders: number;
    totalRevenue:number
};

type BackendMenu = {
  _id: string;
  name: string;
  total_cost: number;
  active: boolean;
  mom_id?: {
    _id: string;
    name: string;
    phone_number?: string;
  };
  mom_details?: {
    business_name?: string;
  };
};

type BackendOrder = {
  _id: string;
  status: string;
  total_amount: number;
  createdAt: string;
  customer_id?: { name: string; phone_number?: string };
  mom_id?: { name: string; phone_number?: string };
};

type DashboardResponse = {
  overview: {
    totalUsers: number;
    totalMoms: number;
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
  };
  recentOrders: BackendOrder[];
};

export const fetchDashboard = async (): Promise<{
  stats: DashboardStats;
  recentOrders: Order[];
}> => {
  const response = await apiClient.get<{ data: DashboardResponse }>('/admin/dashboard');
  const { overview, recentOrders } = response.data.data;

  const stats: DashboardStats = {
    totalUsers: overview.totalUsers,
    totalChefs: overview.totalMoms,
    totalOrders: overview.totalOrders,
    totalRevenue: overview.totalRevenue,
    pendingOrders: overview.pendingOrders,
    deliveredOrders: overview.deliveredOrders,
    cancelledOrders: overview.cancelledOrders,
  };

  const mappedRecentOrders: Order[] = recentOrders.map((order) => ({
    id: order._id,
    user: order.customer_id?.name ?? 'Customer',
    chef: order.mom_id?.name ?? 'Chef',
    amount: order.total_amount,
    status: (order.status ?? 'pending') as Order['status'],
    date: order.createdAt,
    items: [],
    address: '',
  }));

  return { stats, recentOrders: mappedRecentOrders };
};

export const fetchUsers = async (): Promise<User[]> => {
  const response = await apiClient.get<{
    data: { users: BackendUser[] };
  }>('/admin/users', {
    params: { limit: 100, role: 'customer' },
  });

  return response.data.data.users.map((user) => ({
    id: user._id,
    name: user.name,
    email: user.email ?? '—',
    phone: user.phone_number ?? '—',
    status: user.is_active ? 'active' : 'blocked',
  }));
};

export const setUserActive = async (userId: string, active: boolean) => {
  await apiClient.put(`/admin/users/${userId}/status`, { is_active: active });
};

export const fetchChefs = async (): Promise<Chef[]> => {
  const response = await apiClient.get<{
    data: { moms: BackendMom[] };
  }>('/admin/moms', { params: { limit: 100 } });

  return response.data.data.moms.map((mom) => ({
    id: mom._id,
    name: mom.user_id?.name ?? mom.business_name ?? 'Chef',
    email: mom.user_id?.phone_number ?? '—',
    totalOrders: 0,
    earnings: 0,
    status: mom.is_active ? 'active' : 'inactive',
  }));
};

export const setChefActive = async (momId: string, active: boolean) => {
  await apiClient.put(`/admin/moms/${momId}/status`, { is_active: active });
};

export const fetchMenus = async (): Promise<MenuItem[]> => {
  const response = await apiClient.get<{
    data: { menus: BackendMenu[] };
  }>('/admin/menus', { params: { limit: 100 } });

  return response.data.data.menus.map((menu) => ({
    id: menu._id,
    name: menu.name,
    price: menu.total_cost,
    category: menu.mom_details?.business_name ?? menu.mom_id?.name ?? 'Menu',
    status: menu.active ? 'available' : 'unavailable',
  }));
};

export const setMenuActive = async (menuId: string, active: boolean) => {
  await apiClient.put(`/admin/menus/${menuId}/status`, { active });
};

export const fetchOrders = async (filters?: { status?: string;  payment_status?: string}): Promise<Order[]> => {
    const params: Record<string, any> = { limit: 100 };

    if (filters?.status) params.status = filters.status;
    if (filters?.payment_status) params.payment_status = filters.payment_status;
  
    const response = await apiClient.get<{
      data: { orders: BackendOrder[] };
    }>('/orders', { params });
    

  return response.data.data.orders.map((order) => ({
    id: order._id,
    user: order.customer_id?.name ?? 'Customer',
    chef: order.mom_id?.name ?? 'Chef',
    amount: order.total_amount,
    status: (order.status ?? 'pending') as Order['status'],
    date: order.createdAt,
    items: [],
    address: '',
  }));
};

export const fetchOrderById = async (orderId: string): Promise<Order | null> => {
  const response = await apiClient.get<{ data: { order: any } }>(`/orders/${orderId}`);
  const order = response.data.data.order;

  if (!order) return null;

  return {
    id: order._id,
    user: order.customer_id?.name ?? 'Customer',
    chef: order.mom_id?.name ?? 'Chef',
    amount: order.total_amount,
    status: (order.status ?? 'pending') as Order['status'],
    date: order.createdAt,
    items:
      order.menu_id?.items?.map((item: any) => ({
        name: item.item_name ?? 'Item',
        qty: item.quantity ?? 1,
      })) ?? [],
    address:
      `${order.delivery_address?.address_line ?? ''} ${order.delivery_address?.city ?? ''}`.trim() ||
      'Address not available',
    notes: order.special_instructions,
  };
};

export const fetchDeliveredOrders = async (): Promise<Order[]> => fetchOrders({ payment_status: 'paid' });

export const deriveEarnings = (orders: Order[]): {
  periods: RevenueByPeriod[];
  byChef: RevenueByChef[];
} => {
  const byDate = new Map<string, number>();
  const byChef = new Map<string, { chef: string; amount: number; orders: number }>();

  orders.forEach((order) => {
    const dateKey = new Date(order.date).toLocaleDateString('en-US');
    byDate.set(dateKey, (byDate.get(dateKey) ?? 0) + order.amount);

    const chefKey = order.chef;
    const prev = byChef.get(chefKey) ?? { chef: chefKey, amount: 0, orders: 0 };
    prev.amount += order.amount;
    prev.orders += 1;
    byChef.set(chefKey, prev);
  });

  const periods: RevenueByPeriod[] = Array.from(byDate.entries()).map(([label, amount], index) => ({
    id: `DAY-${index}`,
    label,
    amount,
  }));

  const chefRows: RevenueByChef[] = Array.from(byChef.values()).map((entry, index) => ({
    id: `CHEF-${index}`,
    chef: entry.chef,
    amount: entry.amount,
    orders: entry.orders,
  }));
  
    console.log('Periods are', periods, " and byChef ", chefRows);
  return { periods, byChef: chefRows };
};

export const fetchCategoriesFromItems = async (): Promise<Category[]> => {
  const response = await apiClient.get<{
    data: { items: Array<{ category?: string }> };
  }>('/items', { params: { limit: 100 } });

  const categoriesSet = new Set<string>();
  response.data.data.items.forEach((item) => {
    if (item.category) {
      categoriesSet.add(item.category);
    }
  });

  return Array.from(categoriesSet).map((name, index) => ({
    id: `CAT-${index}`,
    name,
    description: '',
  }));
};


