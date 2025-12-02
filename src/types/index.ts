export type UserStatus = 'active' | 'blocked';
export type ChefStatus = 'active' | 'inactive';
export type MenuItemStatus = 'available' | 'unavailable';
export type OrderStatus = 'pending' | 'preparing' | 'delivered' | 'cancelled';

export interface User {
  id: string;
  name: string;
  phone: string;
  joinedAt: string;
  address: string;
  totalSpend: number;
  status: UserStatus;
}

export interface Chef {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  totalOrders: number;
  earnings: number;
  netEarnings: number;
  status: ChefStatus;
}

export interface Order {
  id: string;
  user: string;
  chef: string;
  amount: number;
  status: OrderStatus;
  date: string;
  items: Array<{ name: string; qty: number }>;
  address: string;
  notes?: string;
  delivery_fee?: number;
  tax?: number;
  cancelled_by?: 'customer' | 'mom' | 'admin';
  cancellation_reason?: string;
  refund_status?: 'none' | 'pending_approval' | 'approved' | 'processed' | 'rejected';
  penalty_amount?: number;
  refund_amount?: number;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  status: MenuItemStatus;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface RevenueByPeriod {
  id: string;
  label: string;
  amount: number;
  change?: string;
}

export interface RevenueByChef {
  id: string;
  chef: string;
  orders: number;
  amount: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalChefs: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
}


