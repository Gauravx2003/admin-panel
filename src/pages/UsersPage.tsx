import DataTable from '../components/common/DataTable';
import { useAdminData } from '../context/AdminDataContext';
import { formatCurrency } from '../utils/formatters';

const UsersPage = () => {
  const { users, usersLoading, usersError, toggleUserBlock } = useAdminData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Users</h2>
          <p className="text-sm text-slate-500">Manage customer accounts, status, and access</p>
        </div>
      </div>

      {usersError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {usersError}
        </div>
      )}

      {usersLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading users...
        </div>
      ) : (
        <DataTable
          columns={[
            { header: 'Name', accessor: 'name' },
            { header: 'Phone', accessor: 'phone' },
            { header: 'Joined', accessor: 'joinedAt' },
            { header: 'Address', accessor: 'address' },
            { header: 'Total Spend', render: (user) => formatCurrency(user.totalSpend) },
            { header: 'Cancelled', render: (user) => <span className="text-rose-600">{user.cancelledOrders}</span> },
            {
              header: 'Status',
              render: (user) => (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${user.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                    }`}
                >
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </span>
              ),
            },
            {
              header: 'Actions',
              render: (user) => {
                const isBlocked = user.status === 'blocked';
                return (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleUserBlock(user.id, !isBlocked)}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${isBlocked
                        ? 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                        : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                        }`}
                    >
                      {isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                );
              },
            },
          ]}
          data={users}
          rowKey={(user) => user.id}
        />
      )}
    </div>
  );
};

export default UsersPage;


