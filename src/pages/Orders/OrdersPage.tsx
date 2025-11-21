import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useAdminData } from '../../context/AdminDataContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const statusFilters = ['all', 'pending', 'preparing', 'delivered', 'cancelled'] as const;

const OrdersPage = () => {
  const { orders, ordersLoading, ordersError, refreshOrders } = useAdminData();
  const [filter, setFilter] = useState<(typeof statusFilters)[number]>('all');

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((order) => order.status === filter);
  }, [filter, orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Orders</h2>
          <p className="text-sm text-slate-500">Monitor order flow & manage statuses</p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1">
          {statusFilters.map((statusOption) => (
            <button
              key={statusOption}
              onClick={() => {
                setFilter(statusOption);
                void refreshOrders(statusOption === 'all' ? undefined : statusOption);
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                filter === statusOption ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {statusOption}
            </button>
          ))}
        </div>
      </div>

      {ordersError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {ordersError}
        </div>
      )}

      {ordersLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading orders...
        </div>
      ) : (
        <DataTable
          columns={[
            {
              header: 'Order ID',
              render: (order) => (
                <Link className="font-semibold text-primary-600 hover:underline" to={`/orders/${order.id}`}>
                  {order.id}
                </Link>
              ),
            },
            { header: 'User', accessor: 'user' },
            { header: 'Chef', accessor: 'chef' },
            { header: 'Amount', render: (order) => formatCurrency(order.amount) },
            { header: 'Status', render: (order) => <StatusBadge status={order.status} /> },
            { header: 'Date', render: (order) => formatDateTime(order.date) },
          ]}
          data={filteredOrders}
          rowKey={(order) => order.id}
        />
      )}
    </div>
  );
};

export default OrdersPage;


