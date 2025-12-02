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
  phone_number?: string;
  is_active: boolean;
  is_blocked: boolean;
  createdAt: string;
  address: string;
  totalSpend: number;
  cancelledOrders: number;
};

type BackendMom = {
  _id: string;
  user_id: {
    _id: string;
    name: string;
    phone_number?: string;
    is_active: boolean;
    is_blocked: boolean;
    createdAt: string;
  };
  business_name?: string;
  description?: string;
  is_active: boolean;
  totalOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  netRevenue: number;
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
  delivery_fee?: number;
  tax?: number;
  cancelled_by?: string;
  cancellation_reason?: string;
  refund_status?: string;
  penalty_amount?: number;
  refund_amount?: number;
  payment_status?: string;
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
    phone: user.phone_number ?? '—',
    joinedAt: new Date(user.createdAt).toLocaleDateString(),
    address: user.address || '—',
    totalSpend: user.totalSpend,
    cancelledOrders: user.cancelledOrders,
    status: user.is_blocked ? 'blocked' : 'active',
  }));
};

export const setUserActive = async (userId: string, active: boolean) => {
  await apiClient.put(`/admin/users/${userId}/status`, { is_active: active });
};

export const toggleUserBlock = async (userId: string, blocked: boolean) => {
  await apiClient.put(`/admin/users/${userId}/block`, { is_blocked: blocked });
};

export const fetchChefs = async (): Promise<Chef[]> => {
  const response = await apiClient.get<{
    data: { moms: BackendMom[] };
  }>('/admin/moms', { params: { limit: 100 } });

  return response.data.data.moms.map((mom) => ({
    id: mom._id,
    name: mom.user_id?.name ?? mom.business_name ?? 'Chef',
    email: mom.user_id?.phone_number ?? '—',
    joinedAt: mom.user_id?.createdAt ? new Date(mom.user_id.createdAt).toLocaleDateString() : '—',
    rating: 4.8, // Mock rating for now
    totalOrders: mom.totalOrders,
    cancelledOrders: mom.cancelledOrders,
    totalRevenue: mom.totalRevenue,
    netRevenue: mom.netRevenue,
    status: mom.user_id?.is_blocked ? 'inactive' : 'active',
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

export const fetchOrders = async (filters?: { status?: string; payment_status?: string }): Promise<Order[]> => {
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
    delivery_fee: order.delivery_fee,
    tax: order.tax,
    cancelled_by: order.cancelled_by as any,
    cancellation_reason: order.cancellation_reason,
    refund_status: order.refund_status as any,
    penalty_amount: order.penalty_amount,
    refund_amount: order.refund_amount,
    payment_status: order.payment_status as any,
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

export type EarningsAnalyticsResponse = {
  summary: {
    totalRevenue: number;
    totalDelivery: number;
    totalTax: number;
    netEarnings: number;
  };
  revenuePeriods: RevenueByPeriod[];
  revenueByChef: RevenueByChef[];
};

export const fetchEarningsAnalytics = async (): Promise<EarningsAnalyticsResponse> => {
  const response = await apiClient.get<{ data: EarningsAnalyticsResponse }>('/admin/earnings');
  return response.data.data;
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


export type TimeWindow = {
  start: string;
  end: string;
};

export type SystemSettings = {
  menuPostingWindows: TimeWindow[];
  orderingWindows: TimeWindow[];
  autoDeactivationTimes: string[];
};

export const fetchSettings = async (): Promise<SystemSettings> => {
  const response = await apiClient.get<{ data: { settings: SystemSettings } }>('/settings');
  return response.data.data.settings;
};

export const updateSettings = async (settings: Partial<SystemSettings>) => {
  await apiClient.put('/settings', settings);
};

export const processRefund = async (orderId: string, action: 'approve' | 'reject', penalty_amount?: number) => {
  await apiClient.post(`/orders/${orderId}/refund`, { action, penalty_amount });
};
