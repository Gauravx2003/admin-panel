import StatCard from '../components/cards/StatCard';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const DashboardPage = () => {
  const { stats, statsLoading, statsError, orders, ordersLoading } = useAdminData();

  const statCards =
    stats && [
      { title: 'Total Users', value: stats.totalUsers.toLocaleString() },
      { title: 'Total Chefs', value: stats.totalChefs.toLocaleString() },
      { title: 'Total Orders', value: stats.totalOrders.toLocaleString() },
      { title: 'Total Revenue', value: formatCurrency(stats.totalRevenue) },
      { title: 'Pending Orders', value: stats.pendingOrders },
      { title: 'Delivered Orders', value: stats.deliveredOrders },
      { title: 'Cancelled Orders', value: stats.cancelledOrders },
    ];

  const recentOrders = orders.slice(0, 4);
  console.log("stats are: ", stats);

  return (
    <div className="space-y-8">
      {statsLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading dashboard stats...
        </div>
      )}

      {statsError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {statsError}
        </div>
      )}

      {statCards && !statsLoading && !statsError && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <StatCard key={stat.title} title={stat.title} value={stat.value} />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
            <p className="text-sm text-slate-500">Quick snapshot of what’s happening today</p>
          </div>
          {ordersLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              Loading recent orders...
            </div>
          ) : (
            <DataTable
              columns={[
                { header: 'Order ID', accessor: 'id' },
                { header: 'User', accessor: 'user' },
                { header: 'Chef', accessor: 'chef' },
                { header: 'Amount', render: (order) => formatCurrency(order.amount) },
                { header: 'Status', render: (order) => <StatusBadge status={order.status} /> },
                { header: 'Date', render: (order) => formatDateTime(order.date) },
              ]}
              data={recentOrders}
              rowKey={(order) => order.id}
            />
          )}
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Activity</h3>
            <p className="text-sm text-slate-500">High level view of platform health</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-600">
            <p>Use the sidebar to drill into users, chefs, orders, menus, and earnings in more detail.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;


