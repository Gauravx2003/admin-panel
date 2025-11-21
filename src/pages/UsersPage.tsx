import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';

const UsersPage = () => {
  const { users, usersLoading, usersError, toggleUserStatus } = useAdminData();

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
            { header: 'Email', accessor: 'email' },
            { header: 'Phone', accessor: 'phone' },
            { header: 'Status', render: (user) => <StatusBadge status={user.status} /> },
            {
              header: 'Actions',
              render: (user) => {
                const nextStatus = user.status === 'active' ? 'blocked' : 'active';
                return (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleUserStatus(user.id, nextStatus)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                      {user.status === 'active' ? 'Block' : 'Unblock'}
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


